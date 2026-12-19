/**
 * FR-2 check: selection toolbar, links (Ctrl+K), keyboard access, safe links, 360 px.
 * Needs the app running and a signed-up user with a project. Creates an article "Toolbar check".
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… VAULT_E2E_PROJECT="My project" node e2e/formatting-toolbar.js
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_EMAIL;
const PASSWORD = process.env.VAULT_E2E_PASSWORD;
const PROJECT = process.env.VAULT_E2E_PROJECT || "Responsive check";
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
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
  const p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();
  await p
    .getByRole("button", { name: new RegExp(PROJECT) })
    .first()
    .click();
  await p.getByRole("button", { name: "New article" }).first().click();
  await p.getByLabel("Article title").fill("Toolbar check");
  await p.keyboard.press("Enter");
  await p.keyboard.type("Slow pages lose readers fast.");
  const body = p.getByRole("textbox", { name: "Article body" });
  const toolbar = p.getByRole("toolbar", { name: "Formatting" });

  // Mouse: select a word, toolbar above, Comment below, no overlap.
  await body
    .getByText("Slow pages lose readers fast.")
    .dblclick({ position: { x: 70, y: 10 } });
  await toolbar.waitFor();
  for (const n of [
    "Heading",
    "Bold",
    "Italic",
    "Link",
    "Bulleted list",
    "Numbered list",
    "Quote"
  ])
    ok(
      (await toolbar.getByRole("button", { name: n, exact: true }).count()) ===
        1,
      `button "${n}" has an aria-label`
    );
  const tb = await toolbar.boundingBox(),
    cb = await p
      .getByRole("button", { name: "Comment", exact: true })
      .boundingBox();
  ok(
    cb && tb.y + tb.height <= cb.y,
    "formatting toolbar sits above the Comment button, no overlap"
  );
  await p.screenshot({ path: SHOTS + "/fr2-toolbar.png" });
  const axe = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  ok(
    axe.violations.length === 0,
    "axe: zero violations with the toolbar open " +
      axe.violations.map((v) => v.id)
  );
  await toolbar.getByRole("button", { name: "Bold" }).click();
  ok(
    (await body.locator("strong").count()) === 1,
    "Bold wraps the selection in <strong>"
  );
  ok(
    (await toolbar
      .getByRole("button", { name: "Bold" })
      .getAttribute("aria-pressed")) === "true",
    "Bold shows pressed"
  );

  // Ctrl+K with a selection → link form.
  await p.keyboard.press("ControlOrMeta+k");
  const url = p.getByLabel("Link address");
  await url.waitFor();
  ok(
    await url.evaluate((e) => e === document.activeElement),
    "Ctrl+K focuses the link field"
  );
  await url.fill("javascript:alert(1)");
  await p.keyboard.press("Enter");
  ok(
    await p.getByText("Use a web address like").isVisible(),
    "javascript: link is refused with a message"
  );
  ok((await body.locator("a").count()) === 0, "no link stored for javascript:");
  await url.fill("example.com/slow");
  await p.keyboard.press("Enter");
  const a = body.locator("a");
  await a.waitFor();
  ok(
    (await a.getAttribute("href")) === "https://example.com/slow",
    "link added, https:// added for a bare domain"
  );
  ok(
    (await a.getAttribute("rel")).includes("noopener noreferrer") &&
      (await a.getAttribute("target")) === "_blank",
    "link opens safely: rel noopener noreferrer, target _blank"
  );
  // Clicking the link in the editor does not navigate.
  await a.click();
  await p.waitForTimeout(300);
  ok(
    p.url().startsWith(BASE) && ctx.pages().length === 1,
    "clicking a link while writing does not open it"
  );

  // Caret in the link, Ctrl+K → edit, prefilled.
  await p.keyboard.press("ControlOrMeta+k");
  await url.waitFor();
  ok(
    (await url.inputValue()) === "https://example.com/slow",
    "Ctrl+K inside a link edits it (prefilled)"
  );
  await url.fill("https://example.org/");
  await p.keyboard.press("Enter");
  await p.waitForFunction(
    () =>
      document.querySelector(".article-body a")?.getAttribute("href") ===
      "https://example.org/"
  );
  ok(true, "link edited");
  await a.click();
  await p.keyboard.press("ControlOrMeta+k");
  await url.waitFor();
  await p.screenshot({ path: SHOTS + "/fr2-link-edit.png" });
  await p.getByRole("button", { name: "Remove link" }).click();
  await p.waitForFunction(() => !document.querySelector(".article-body a"));
  ok(true, "Remove link unlinks the text");

  // Keyboard only: select, Alt+F10, arrows, Enter, Escape.
  await body.click();
  await p.keyboard.press("End");
  await p.keyboard.press("Shift+Home");
  await toolbar.waitFor();
  await p.keyboard.press("Alt+F10");
  ok(
    await toolbar
      .getByRole("button", { name: "Heading" })
      .evaluate((e) => e === document.activeElement),
    "Alt+F10 focuses the first toolbar button"
  );
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("ArrowRight");
  ok(
    await toolbar
      .getByRole("button", { name: "Italic" })
      .evaluate((e) => e === document.activeElement),
    "arrow keys move between buttons"
  );
  await p.keyboard.press("Enter");
  ok(
    (await body.locator("em").count()) >= 1,
    "Enter on Italic formats the selection; toolbar keeps focus"
  );
  ok(
    await toolbar
      .getByRole("button", { name: "Italic" })
      .evaluate((e) => e === document.activeElement),
    "focus stays on the toolbar after a keyboard action"
  );
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  ok(
    (await body.locator("blockquote").count()) === 1,
    "End then Enter applies Quote"
  );
  await p.keyboard.press("Escape");
  ok(
    await body.evaluate((e) => e === document.activeElement),
    "Escape returns focus to the text"
  );
  for (const [n, sel] of [
    ["Bulleted list", "ul"],
    ["Numbered list", "ol"],
    ["Heading", "h2"]
  ]) {
    await p.keyboard.press("Alt+F10");
    await toolbar.getByRole("button", { name: n, exact: true }).click();
    ok((await body.locator(sel).count()) >= 1, `${n} button works`);
  }

  // Persisted after reload: link rel survives.
  await body.getByText("Slow pages").dblclick({ position: { x: 20, y: 10 } });
  await p.keyboard.press("ControlOrMeta+k");
  await url.fill("https://example.com");
  await p.keyboard.press("Enter");
  await p.getByText(/Saved/).waitFor();
  await p.waitForTimeout(1600);
  await p.reload();
  await p
    .getByRole("tab", { name: /Toolbar check/ })
    .click()
    .catch(() => {});
  await p.locator(".article-body a").waitFor();
  ok(
    (await p.locator(".article-body a").getAttribute("rel")).includes(
      "noopener"
    ),
    "saved link keeps rel after reload"
  );

  // 360 px: toolbar inside the viewport.
  await p.setViewportSize({ width: 360, height: 740 });
  await p.locator(".article-body a").dblclick();
  await toolbar.waitFor();
  const t3 = await toolbar.boundingBox();
  ok(
    t3.x >= 0 && t3.x + t3.width <= 360,
    `toolbar fits at 360 px (x=${Math.round(t3.x)}, w=${Math.round(t3.width)})`
  );
  await p.screenshot({ path: SHOTS + "/fr2-toolbar-360.png" });
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
