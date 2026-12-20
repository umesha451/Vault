/**
 * FR-22 check: move a piece to another project from the piece tab's ⋯ menu. Creates two
 * throwaway projects through the API and deletes them at the end.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/move-piece.js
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
  const headers = { "X-XSRF-TOKEN": csrf.value };
  const api = async (method, url, options) => {
    const r = await p.request.fetch(BASE + url, {
      method,
      headers,
      ...options
    });
    if (!r.ok()) throw new Error(method + " " + url + " " + r.status());
    return r.status() === 204 ? null : (await r.json()).results[0];
  };
  const from = await api("POST", "/v1/projects", {
    data: { name: "Move from" }
  });
  const to = await api("POST", "/v1/projects", { data: { name: "Move to" } });
  try {
    const article = await api("POST", "/v1/articles", {
      data: { projectId: from.id, title: "Old home" }
    });
    const piece = await api("POST", "/v1/inspo/pieces", {
      multipart: {
        projectId: String(from.id),
        type: "ARTICLE",
        title: "Travelling quote",
        excerpt: "A piece that changes projects."
      }
    });
    await api("POST", "/v1/inspo/links", {
      data: { articleId: article.id, pieceId: piece.id }
    });
    await api("POST", "/v1/comments", {
      data: { pieceId: piece.id, body: "Comes along" }
    });

    await p.reload();
    await p
      .getByRole("button", { name: /^Move from/ })
      .first()
      .click();
    await p.getByRole("button", { name: "Old home", exact: true }).click();
    const inspoTab = p.getByRole("tab", { name: /^Inspo/ });
    if ((await inspoTab.getAttribute("aria-selected")) !== "true")
      await inspoTab.click();
    await p
      .getByRole("button", {
        name: "Article: Travelling quote, used in this article"
      })
      .click();
    await p.getByRole("heading", { name: "Travelling quote" }).waitFor();

    await p
      .getByRole("button", { name: "More actions for Travelling quote" })
      .click();
    await p.getByRole("menuitem", { name: "Move to project" }).click();
    const dialog = p.getByRole("dialog", { name: "Move “Travelling quote”" });
    ok(await dialog.isVisible(), "move dialog opens");
    const select = dialog.getByLabel("Project");
    const options = await select.locator("option").allTextContents();
    ok(!options.includes("Move from"), "current project is not offered");
    await select.selectOption({ label: "Move to" });
    await p.screenshot({ path: SHOTS + "/move-piece.png" });
    await dialog.getByRole("button", { name: "Move", exact: true }).click();
    await p.getByText("Moved to Move to").waitFor();
    ok(true, "toast confirms the move");
    ok(!(await dialog.isVisible()), "dialog closes");
    ok(
      !(await p
        .getByRole("button", { name: "Insert into article" })
        .isVisible()),
      "piece tab no longer offers inserting into the old project's article"
    );

    const moved = await api("GET", "/v1/inspo/pieces/" + piece.id);
    ok(moved.projectId === to.id, "piece belongs to the new project");
    const oldGraph = await api(
      "GET",
      `/v1/inspo/graph?projectId=${from.id}&articleId=${article.id}`
    );
    ok(
      oldGraph.nodes.length === 0,
      "old article's graph no longer has the piece"
    );
    const comments = await api("GET", "/v1/comments?projectId=" + to.id);
    ok(comments.comments.length === 1, "comment followed the piece");

    await p
      .getByRole("button", { name: "More actions for Travelling quote" })
      .click();
    await p.getByRole("menuitem", { name: "Move to project" }).click();
    const back = await dialog
      .getByLabel("Project")
      .locator("option")
      .allTextContents();
    ok(
      back.includes("Move from") && !back.includes("Move to"),
      "picker follows the new project"
    );
    await p.keyboard.press("Escape");
  } finally {
    await api("DELETE", "/v1/projects/" + from.id);
    await api("DELETE", "/v1/projects/" + to.id);
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
