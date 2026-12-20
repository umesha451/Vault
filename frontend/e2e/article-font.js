/**
 * FR-19 check: switch one article to sans-serif, reload, and see it kept; other articles
 * stay serif. Creates a throwaway project through the API and deletes it at the end.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/article-font.js
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_EMAIL;
const PASSWORD = process.env.VAULT_E2E_PASSWORD;
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const BROWSER = process.env.VAULT_E2E_BROWSER || "chromium";
const playwright = require("playwright");
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};
(async () => {
  const b = await playwright[BROWSER].launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();
  const csrf = (await ctx.cookies()).find((c) => c.name === "XSRF-TOKEN");
  const api = async (method, url, options) => {
    const r = await p.request.fetch(BASE + url, {
      method,
      headers: { "X-XSRF-TOKEN": csrf.value },
      ...options
    });
    if (!r.ok()) throw new Error(method + " " + url + " " + r.status());
    return r.status() === 204 ? null : (await r.json()).results[0];
  };
  const project = await api("POST", "/v1/projects", {
    data: { name: "Font check" }
  });
  try {
    const sans = await api("POST", "/v1/articles", {
      data: { projectId: project.id, title: "In sans" }
    });
    await api("PATCH", "/v1/articles/" + sans.id, {
      data: {
        contentJson: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Body text here." }]
            }
          ]
        }
      }
    });
    await api("POST", "/v1/articles", {
      data: { projectId: project.id, title: "In serif" }
    });

    const bodyFont = () =>
      p
        .getByRole("textbox", { name: "Article body" })
        .evaluate((el) => getComputedStyle(el).fontFamily);
    const titleFont = () =>
      p
        .getByRole("textbox", { name: "Article title" })
        .evaluate((el) => getComputedStyle(el).fontFamily);
    const toggle = p.getByRole("button", {
      name: "Sans-serif font for this article"
    });

    await p.reload();
    await p
      .getByRole("button", { name: /^Font check/ })
      .first()
      .click();
    await p.getByRole("button", { name: "In sans", exact: true }).click();
    ok(/Charter/.test(await bodyFont()), "a new article is serif");
    ok(
      (await toggle.getAttribute("aria-pressed")) === "false",
      "toggle shows serif (not pressed)"
    );
    await toggle.click();
    await p.waitForResponse(
      (r) =>
        r.url().includes("/v1/articles/" + sans.id) &&
        r.request().method() === "PATCH"
    );
    ok(/Inter/.test(await bodyFont()), "body switches to sans-serif");
    ok(/Inter/.test(await titleFont()), "title switches to sans-serif");
    ok(
      (await toggle.getAttribute("aria-pressed")) === "true",
      "toggle is pressed"
    );
    await p.screenshot({ path: SHOTS + "/article-font-sans.png" });

    await p.reload();
    await p.getByRole("textbox", { name: "Article body" }).waitFor();
    ok(/Inter/.test(await bodyFont()), "sans-serif is kept after reload");
    ok(
      (await api("GET", "/v1/articles/" + sans.id)).font === "SANS",
      "saved with the article"
    );

    await p.getByRole("button", { name: "In serif", exact: true }).click();
    await p
      .getByRole("textbox", { name: "Article title" })
      .and(p.locator(":visible"))
      .first()
      .waitFor();
    ok(/Charter/.test(await bodyFont()), "another article stays serif");
    ok(
      (await toggle.getAttribute("aria-pressed")) === "false",
      "toggle follows the active article"
    );

    await p.getByRole("tab", { name: /In sans/ }).click();
    await toggle.click();
    await p.waitForResponse(
      (r) =>
        r.url().includes("/v1/articles/" + sans.id) &&
        r.request().method() === "PATCH"
    );
    ok(/Charter/.test(await bodyFont()), "switches back to serif");
    ok(
      (await api("GET", "/v1/articles/" + sans.id)).contentJson.content[0]
        .content[0].text === "Body text here.",
      "content untouched"
    );
  } finally {
    await api("DELETE", "/v1/projects/" + project.id);
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
