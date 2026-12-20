/**
 * FR-21 check: the bookmarklet page, saving a page (title, URL, selection) to the last-used
 * project, Undo, Change project, odd input, and sign-in first. Creates two throwaway
 * projects through the API and deletes them at the end.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/bookmarklet.js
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
const SITE = "https://blog.example.test/slow-web";
const sitePage = (title, body) =>
  `<!doctype html><html><head><title>${title}</title></head><body><p id="quote">${body}</p></body></html>`;

const signIn = async (p) => {
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
};

(async () => {
  const b = await playwright[BROWSER].launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  let siteHtml = sitePage("The slow web", "Slow down and read the whole page.");
  await ctx.route("https://*.example.test/**", (route) =>
    route.fulfill({ contentType: "text/html", body: siteHtml })
  );
  const dialogs = [];
  // Every dialog an alert() would open in any page of the run.
  ctx.on("page", (page) =>
    page.on("dialog", (d) => dialogs.push(d.message()) && d.dismiss())
  );
  const p = await ctx.newPage();
  p.on("dialog", (d) => dialogs.push(d.message()) && d.dismiss());
  await p.goto(BASE + "/sign-in");
  await signIn(p);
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
  const graphOf = async (projectId, articleId) =>
    (
      await api(
        "GET",
        `/v1/inspo/graph?projectId=${projectId}&articleId=${articleId}`
      )
    ).nodes;

  const a = await api("POST", "/v1/projects", { data: { name: "Clip A" } });
  const bProject = await api("POST", "/v1/projects", {
    data: { name: "Clip B" }
  });
  try {
    const article = await api("POST", "/v1/articles", {
      data: { projectId: a.id, title: "Clip notes" }
    });
    const articleB = await api("POST", "/v1/articles", {
      data: { projectId: bProject.id, title: "Clip B notes" }
    });

    // The guide page.
    const guide = await ctx.newPage();
    await guide.goto(BASE + "/bookmarklet");
    const link = guide.getByRole("link", { name: "Save to Vault" });
    const code = await link.getAttribute("href");
    ok(code.startsWith("javascript:"), "guide shows a bookmarklet link");
    ok(
      (await link.getAttribute("draggable")) === "true",
      "the link is draggable"
    );
    ok(
      await guide
        .getByText("Drag the Save to Vault button onto the bar.")
        .isVisible(),
      "guide explains how to install it"
    );
    await guide.screenshot({ path: SHOTS + "/bookmarklet-guide.png" });
    await guide.close();
    const script = decodeURIComponent(code.slice("javascript:".length));

    // Workspace open on Clip A's article: Clip A becomes the last-used project.
    await p.reload();
    await p
      .getByRole("button", { name: /^Clip A/ })
      .first()
      .click();
    await p.getByRole("button", { name: "Clip notes", exact: true }).click();
    const inspoTab = p.getByRole("tab", { name: /^Inspo/ });
    if ((await inspoTab.getAttribute("aria-selected")) !== "true")
      await inspoTab.click();

    const clip = async (url, selectText) => {
      const site = await ctx.newPage();
      await site.goto(url);
      if (selectText)
        await site.evaluate(() => {
          const range = document.createRange();
          range.selectNodeContents(document.getElementById("quote"));
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        });
      const [popup] = await Promise.all([
        ctx.waitForEvent("page"),
        site.evaluate(script)
      ]);
      await popup.waitForLoadState();
      return { site, popup };
    };

    // 1. Save with a selection.
    let { site, popup } = await clip(SITE, true);
    await popup.getByText("Saved to Clip A").waitFor();
    ok(true, "popup confirms: Saved to Clip A (the last-used project)");
    await popup.screenshot({ path: SHOTS + "/bookmarklet-saved.png" });
    let nodes = await graphOf(a.id, article.id);
    ok(
      nodes.length === 1 && nodes[0].title === "The slow web",
      "piece saved with the page title"
    );
    let piece = await api("GET", "/v1/inspo/pieces/" + nodes[0].id);
    ok(piece.sourceUrl === SITE, "piece keeps the page URL");
    ok(
      piece.excerpt === "Slow down and read the whole page.",
      "selected text is the excerpt"
    );
    ok(piece.type === "ARTICLE", "a selection makes an excerpt piece");
    await p
      .getByRole("button", { name: "Article: The slow web" })
      .waitFor({ timeout: 5000 });
    ok(true, "the open Vault window shows the new piece without a reload");

    // 2. Undo.
    await popup.getByRole("button", { name: "Undo" }).click();
    await popup.getByText("Removed from Vault.").waitFor();
    ok(
      (await graphOf(a.id, article.id)).length === 0,
      "Undo removes the piece"
    );
    await popup.close();
    await site.close();

    // 3. Change project; the next clip goes to the new last-used project.
    ({ site, popup } = await clip(SITE, false));
    await popup.getByText("Saved to Clip A").waitFor();
    piece = await api(
      "GET",
      "/v1/inspo/pieces/" + (await graphOf(a.id, article.id))[0].id
    );
    ok(
      piece.type === "LINK" && piece.excerpt === null,
      "without a selection it is a link piece"
    );
    await popup.getByRole("button", { name: "Change project" }).click();
    await popup.getByLabel("Project").selectOption({ label: "Clip B" });
    await popup.screenshot({ path: SHOTS + "/bookmarklet-change.png" });
    await popup.getByRole("button", { name: "Move", exact: true }).click();
    await popup.getByText("Saved to Clip B").waitFor();
    ok(
      (await graphOf(bProject.id, articleB.id)).length === 1,
      "Change project moves the piece"
    );
    await popup.close();
    await site.close();
    siteHtml = sitePage("Second page", "Another quote.");
    ({ site, popup } = await clip("https://news.example.test/second", false));
    await popup.getByText("Saved to Clip B").waitFor();
    ok(true, "the next clip goes to the project chosen last (Clip B)");
    await popup.close();
    await site.close();

    // 4. Odd input: markup, control characters, a very long title, emoji.
    const oddTitle =
      "<img src=x onerror=alert(1)>\"'&amp; 🧪 " + "Long ".repeat(100);
    siteHtml = sitePage(
      oddTitle.replace(/</g, "&lt;"),
      "&lt;script&gt;alert(2)&lt;/script&gt;Quote with <b>tags</b>\u0007 and a bell"
    );
    ({ site, popup } = await clip(
      "https://odd.example.test/a?b=1&c=%20#frag",
      true
    ));
    await popup.getByText("Saved to Clip B").waitFor();
    const odd = (await graphOf(bProject.id, articleB.id)).find((n) =>
      n.title.startsWith("<img")
    );
    ok(Boolean(odd), "a title with markup is saved as plain text");
    ok(odd.title.length <= 300, "a long title is cut to 300 characters");
    const oddPiece = await api("GET", "/v1/inspo/pieces/" + odd.id);
    ok(
      oddPiece.sourceUrl === "https://odd.example.test/a?b=1&c=%20#frag",
      "a URL with query and fragment survives"
    );
    ok(
      !/[\u0000-\u0008]/.test(oddPiece.excerpt),
      "control characters are dropped"
    );
    ok(
      oddPiece.excerpt.startsWith("<script>alert(2)</script>"),
      "markup in the selection is kept as text"
    );
    await popup.getByText(odd.title.slice(0, 30)).waitFor();
    ok(true, "the popup shows the markup title as text");
    ok(dialogs.length === 0, "no script ran (no alert)");
    await popup.close();
    await site.close();

    const bad = await ctx.newPage();
    await bad.goto(
      BASE +
        "/clip?url=" +
        encodeURIComponent("javascript:alert(3)") +
        "&title=x"
    );
    await bad.getByText("This page can't be saved").waitFor();
    await bad.goto(
      BASE + "/clip?url=" + encodeURIComponent("file:///etc/passwd")
    );
    await bad.getByText("This page can't be saved").waitFor();
    await bad.goto(BASE + "/clip");
    await bad.getByText("This page can't be saved").waitFor();
    ok(dialogs.length === 0, "non-http pages are refused and nothing runs");
    await bad.close();

    // 5. Signed out: sign in first, then the save happens.
    const fresh = await b.newContext({ viewport: { width: 440, height: 420 } });
    const out = await fresh.newPage();
    await out.goto(
      BASE +
        "/clip?url=" +
        encodeURIComponent("https://signed.example.test/x") +
        "&title=" +
        encodeURIComponent("Signed out clip")
    );
    await out.waitForURL(/\/sign-in\?next=/);
    ok(true, "a signed-out visitor is sent to sign in");
    await signIn(out);
    await out.getByText(/^Saved to /).waitFor();
    ok(
      /\/clip\?/.test(out.url()),
      "after sign-in it returns to the clip and saves"
    );
    await out.getByRole("button", { name: "Undo" }).click();
    await out.getByText("Removed from Vault.").waitFor();
    await fresh.close();
  } finally {
    await api("DELETE", "/v1/projects/" + a.id);
    await api("DELETE", "/v1/projects/" + bProject.id);
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
