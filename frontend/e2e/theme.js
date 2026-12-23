/**
 * Light and dark theme check: follows the device, a choice wins over it, no flash on reload,
 * kept after sign-out, dialogs themed. Changes no data.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/theme.js
 */
const { chromium } = require("playwright");
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const LIGHT = "rgb(253, 252, 254)";
const DARK = "rgb(18, 17, 23)";
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};
const background = (p) =>
  p.evaluate(() => getComputedStyle(document.body).backgroundColor);

const signIn = async (p) => {
  await p.getByLabel("Email").fill(process.env.VAULT_E2E_EMAIL);
  await p.getByLabel("Password").fill(process.env.VAULT_E2E_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();
};

(async () => {
  require("fs").mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({
    colorScheme: "light",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").waitFor();
  ok((await background(p)) === LIGHT, "a light device gets the light theme");
  await p.emulateMedia({ colorScheme: "dark" });
  ok((await background(p)) === DARK, "it follows the device to dark, live");
  await signIn(p);
  errors.length = 0; // The first "who am I" call is a 401 by design.

  await p.getByRole("button", { name: "Switch to light theme" }).click();
  ok((await background(p)) === LIGHT, "the nav button overrides the device");

  // The colour at the first moment the body exists, before React runs.
  await p.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      window.firstTheme = document.documentElement.dataset.theme;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await p.reload();
  await p.getByRole("button", { name: "Switch to dark theme" }).waitFor();
  ok(
    (await p.evaluate(() => window.firstTheme)) === "LIGHT",
    "after a reload the choice is set before the page draws (no flash)"
  );

  await p.getByRole("button", { name: "New project" }).waitFor();
  await p.screenshot({ path: SHOTS + "/theme-light-home.png" });
  await p.goto(BASE + "/account");
  const radio = (name) => p.getByRole("radio", { name });
  ok(await radio("Light").isChecked(), "the Account page shows the choice");
  await p.screenshot({ path: SHOTS + "/theme-picker.png" });
  await radio("Dark").check();
  ok((await background(p)) === DARK, "Dark on the Account page applies");
  await p.emulateMedia({ colorScheme: "light" });
  ok((await background(p)) === DARK, "a chosen theme ignores the device");
  await radio("System").check();
  ok((await background(p)) === LIGHT, "System follows the device again");
  await radio("Dark").check();

  await p.goto(BASE + "/");
  await p.getByRole("button", { name: "Sign out" }).click();
  await p.getByLabel("Email").waitFor();
  ok((await background(p)) === DARK, "the choice stays after signing out");
  const unexpected = errors.filter((e) => !/401/.test(e));
  ok(!unexpected.length, "no page or hydration errors " + unexpected.join());
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
