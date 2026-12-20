/**
 * FR-20 check: export an article as .md and a project as .zip from the ⋯ menus. Needs the
 * app running and a signed-up user with a project VAULT_E2E_PROJECT that has articles.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/markdown-export.js
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_EMAIL;
const PASSWORD = process.env.VAULT_E2E_PASSWORD;
const PROJECT = process.env.VAULT_E2E_PROJECT || "Essays";
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const { chromium } = require("playwright");
const { execSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    acceptDownloads: true
  });
  const p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();
  const projectRow = p
    .getByRole("button", { name: new RegExp("^" + PROJECT) })
    .first();
  if ((await projectRow.getAttribute("aria-expanded")) !== "true")
    await projectRow.click();

  await p
    .getByRole("button", { name: "More actions for " + PROJECT, exact: true })
    .click();
  const exportItem = p.getByRole("menuitem", { name: "Export as Markdown" });
  ok(await exportItem.isVisible(), 'project menu offers "Export as Markdown"');
  await p.screenshot({ path: SHOTS + "/export-menu.png" });
  const [zipDownload] = await Promise.all([
    p.waitForEvent("download"),
    exportItem.click()
  ]);
  ok(
    /\.zip$/.test(zipDownload.suggestedFilename()),
    "project downloads as " + zipDownload.suggestedFilename()
  );
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vault-export-"));
  const zipPath = path.join(dir, zipDownload.suggestedFilename());
  await zipDownload.saveAs(zipPath);
  const names = execSync(`unzip -Z1 "${zipPath}"`)
    .toString()
    .trim()
    .split("\n")
    .filter(Boolean);
  ok(
    names.length > 0 && names.every((n) => n.endsWith(".md")),
    "the zip holds one .md per article: " + names.join(", ")
  );

  const firstArticle = p.locator("nav li li").first();
  const articleMenu = firstArticle.getByRole("button", {
    name: /^More actions for /
  });
  await articleMenu.click();
  const [mdDownload] = await Promise.all([
    p.waitForEvent("download"),
    p.getByRole("menuitem", { name: "Export as Markdown" }).click()
  ]);
  const mdPath = path.join(dir, mdDownload.suggestedFilename());
  await mdDownload.saveAs(mdPath);
  const markdown = fs.readFileSync(mdPath, "utf8");
  ok(
    mdDownload.suggestedFilename().endsWith(".md"),
    "article downloads as " + mdDownload.suggestedFilename()
  );
  ok(/^# \S/.test(markdown), "the file starts with the title as a # heading");
  ok(
    names.includes(mdDownload.suggestedFilename()),
    "the single file matches its entry in the project zip"
  );
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
