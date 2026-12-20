/**
 * Reliability check for the local draft cache (PRD: ≤ 2 s of typing lost on a crash or lost
 * connection; unsaved text restored on reload). Simulates a crash (tab closed without unload
 * handlers), going offline, offline + closed tab, a save made elsewhere (conflict), Discard
 * and sign-out. Needs the app running and psql access to the dev database to read what the
 * server stored. Creates an article "Draft check" in the project VAULT_E2E_PROJECT and
 * deletes it at the end.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… PGPASSWORD=… node e2e/draft-cache.js
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_EMAIL;
const PASSWORD = process.env.VAULT_E2E_PASSWORD;
const PROJECT = process.env.VAULT_E2E_PROJECT || "Essays";
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const DB = process.env.VAULT_E2E_DB || "-h localhost -U vault vault";
const { chromium } = require("playwright");
const { execSync } = require("child_process");
const sql = (q) =>
  execSync(`psql ${DB} -Atc "${q.replace(/"/g, '\\"')}"`)
    .toString()
    .trim();
const waitFor = async (page, check, ms = 8000) => {
  for (let t = 0; t < ms; t += 250) {
    if (check()) return true;
    await page.waitForTimeout(250);
  }
  return check();
};
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2
  });
  let p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();
  await p
    .getByRole("button", { name: new RegExp("^" + PROJECT) })
    .first()
    .click();
  await p.getByRole("button", { name: "New article" }).first().click();
  await p.getByLabel("Article title").fill("Draft check");
  await p.keyboard.press("Enter");
  await p.keyboard.type("Saved line.");
  let id = "";
  for (let i = 0; i < 40 && !id; i += 1) {
    await p.waitForTimeout(250);
    id = sql(
      "select id from article where title='Draft check' and is_active and content_json::text like '%Saved line.%' order by id desc limit 1"
    );
  }
  const body = () =>
    sql(`select coalesce(content_json::text,'') from article where id=${id}`);
  ok(body().includes("Saved line."), "baseline saved to the server");

  // 1. Crash: type, then the tab dies 500 ms later (before the 1 s autosave), no unload handlers.
  await p.keyboard.type(" Typed just before the crash.");
  await p.waitForTimeout(500);
  await p.close({ runBeforeUnload: false });
  ok(
    !body().includes("before the crash"),
    "crash: the text never reached the server"
  );
  p = await ctx.newPage();
  await p.goto(BASE + "/");
  const editor = p.getByRole("textbox", { name: "Article body" });
  await editor.getByText(/before the crash/).waitFor({ timeout: 8000 });
  ok(true, "crash: reopening restores the unsaved text into the editor");
  ok(
    await p.getByText("Unsaved changes restored").isVisible(),
    "crash: a toast says it was restored (with Discard)"
  );
  await p.screenshot({ path: SHOTS + "/draft-restored.png" });
  ok(
    await waitFor(p, () => body().includes("Typed just before the crash.")),
    "crash: the restored text is saved to the server"
  );
  ok(
    await p.evaluate(
      () =>
        !JSON.parse(localStorage.getItem("vault-article-drafts")).state
          .draftsByArticleId[location.hash ? 0 : 0] &&
        Object.keys(
          JSON.parse(localStorage.getItem("vault-article-drafts")).state
            .draftsByArticleId
        ).length === 0
    ),
    "crash: the draft is cleared once saved"
  );

  // 2. Lost connection: offline typing stays local, status says so, saves when back online.
  await editor.click();
  await p.keyboard.press("ControlOrMeta+End");
  await ctx.setOffline(true);
  await p.keyboard.type(" Written offline.");

  await p
    .getByText("Not saved · kept on this device")
    .waitFor({ timeout: 5000 });
  ok(true, 'offline: status shows "Not saved · kept on this device"');
  await p.screenshot({ path: SHOTS + "/draft-offline.png" });
  ok(
    !body().includes("Written offline."),
    "offline: nothing reached the server"
  );
  ok(
    await p.evaluate(() =>
      JSON.stringify(
        JSON.parse(localStorage.getItem("vault-article-drafts")).state
      ).includes("Written offline.")
    ),
    "offline: the text is in the local draft"
  );
  await ctx.setOffline(false);
  ok(
    await waitFor(p, () => body().includes("Written offline."), 20000),
    "back online: saved without another keystroke"
  );

  // 3. Offline, then the tab closes: restored and saved next time.
  await ctx.setOffline(true);
  await editor.click();
  await p.keyboard.press("ControlOrMeta+End");
  await p.keyboard.type(" Offline and closed.");
  await p.waitForTimeout(1500);
  await p.close({ runBeforeUnload: false });
  await ctx.setOffline(false);
  p = await ctx.newPage();
  await p.goto(BASE + "/");
  await p
    .getByRole("textbox", { name: "Article body" })
    .getByText(/Offline and closed/)
    .waitFor({ timeout: 8000 });
  ok(
    await waitFor(p, () => body().includes("Offline and closed.")),
    "offline + closed tab: restored and saved on the next visit"
  );

  // 4. Conflict: a draft exists, then the article is saved elsewhere.
  const ed2 = p.getByRole("textbox", { name: "Article body" });
  await ed2.click();
  await p.keyboard.press("ControlOrMeta+End");
  await p.keyboard.type(" Draft that loses.");
  await p.waitForTimeout(500);
  await p.close({ runBeforeUnload: false });
  sql(
    `update article set content_json='{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Edited on another device."}]}]}', updated_at=now() + interval '1 minute' where id=${id}`
  );
  p = await ctx.newPage();
  await p.goto(BASE + "/");
  const ed3 = p.getByRole("textbox", { name: "Article body" });
  await ed3.getByText("Edited on another device.").waitFor({ timeout: 8000 });
  ok(
    await p.getByText(/Unsaved changes from .* found/).isVisible(),
    "conflict: the saved version shows and a toast offers the draft"
  );
  ok(
    !(await ed3.innerText()).includes("Draft that loses"),
    "conflict: the draft is not applied silently"
  );
  await p.screenshot({ path: SHOTS + "/draft-conflict.png" });
  await p.getByRole("button", { name: "Restore" }).click();
  await ed3.getByText(/Draft that loses/).waitFor();
  ok(
    await waitFor(p, () => body().includes("Draft that loses.")),
    "conflict: Restore puts the draft back and saves it"
  );

  // 5. Discard after a restore goes back to the saved version.
  await ed3.click();
  await p.keyboard.press("ControlOrMeta+End");
  await p.keyboard.type(" Throwaway.");
  await p.waitForTimeout(500);
  await p.close({ runBeforeUnload: false });
  p = await ctx.newPage();
  await p.goto(BASE + "/");
  const ed4 = p.getByRole("textbox", { name: "Article body" });
  await ed4.getByText(/Throwaway/).waitFor({ timeout: 8000 });
  await p.getByRole("button", { name: "Discard" }).click();
  ok(
    (await waitFor(p, () => !body().includes("Throwaway"))) &&
      !(await ed4.innerText()).includes("Throwaway"),
    "Discard returns to the saved version"
  );

  // 6. Sign-out clears local drafts.
  await ed4.click();
  await p.keyboard.type(" x");
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "Sign out" }).click();
  await p.waitForURL(/sign-in/);
  ok(
    await p.evaluate(() => {
      const v = localStorage.getItem("vault-article-drafts");
      return (
        v === null ||
        Object.keys(JSON.parse(v).state.draftsByArticleId).length === 0
      );
    }),
    "sign-out leaves no draft text on this browser"
  );
  sql(`delete from article where id = ${Number(id)}`);
  console.log("deleted test article", id);
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
