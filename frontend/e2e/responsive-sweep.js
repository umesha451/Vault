// Responsive + accessibility sweep against a running app (npm run build && next start, API up).
// Signs in, creates a sample project, then checks every view at 360-1440 px for horizontal
// overflow or clipped content and runs axe-core (WCAG 2.1 AA). Needs playwright and
// @axe-core/playwright resolvable from here. Usage:
//   VAULT_E2E_EMAIL=me@vault.local VAULT_E2E_PASSWORD=... node e2e/responsive-sweep.js

const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const SHOTS = process.env.SHOTS || "e2e-shots";
const BASE = "http://localhost:3000";
// "light" or "dark". Each has its own test project, so both can run at the same time.
const COLOR_SCHEME = process.env.VAULT_E2E_COLOR_SCHEME || "dark";
const PROJECT = `Responsive check ${COLOR_SCHEME}`;
const WIDTHS = [
  [360, 740],
  [390, 844],
  [768, 1024],
  [899, 900],
  [901, 900],
  [1280, 800],
  [1440, 900]
];
const findings = [];

const para = (text, marks) => ({
  type: "paragraph",
  content: [{ type: "text", text, ...(marks && { marks }) }]
});

async function api(page, method, url, body) {
  return page.evaluate(
    async ({ method, url, body }) => {
      const xsrf = (
        document.cookie.split("; ").find((c) => c.startsWith("XSRF-TOKEN=")) ||
        "="
      ).split("=")[1];
      const isForm = body && body.__form;
      const init = { method, headers: { "X-XSRF-TOKEN": xsrf } };
      if (isForm) {
        const f = new FormData();
        Object.entries(body.__form).forEach(([k, v]) => f.append(k, v));
        init.body = f;
      } else if (body) {
        init.headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(body);
      }
      const r = await fetch(url, init);
      return { status: r.status, json: await r.json().catch(() => null) };
    },
    { method, url, body }
  );
}

async function overflow(page, label) {
  const result = await page.evaluate(() => {
    const vw = window.innerWidth;
    const doc = document.documentElement;
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || style.display === "none") continue;
      if (r.right > vw + 1 || r.left < -1) {
        let p = el.parentElement,
          clipped = false;
        while (p) {
          const s = getComputedStyle(p);
          if (/(auto|scroll)/.test(s.overflowX)) {
            const pr = p.getBoundingClientRect();
            if (pr.right <= vw + 1) {
              clipped = true;
              break;
            }
          }
          p = p.parentElement;
        }
        if (!clipped)
          offenders.push(
            `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} [${Math.round(r.left)}..${Math.round(r.right)}] "${(el.innerText || el.getAttribute("aria-label") || "").slice(0, 30)}"`
          );
      }
    }
    return {
      scrollWidth: doc.scrollWidth,
      vw,
      offenders: offenders.slice(0, 6)
    };
  });
  if (result.scrollWidth > result.vw + 1 || result.offenders.length) {
    findings.push(
      `${label}: page scrollWidth ${result.scrollWidth} > ${result.vw}; ${result.offenders.join(" | ")}`
    );
  }
}

// Nothing in the editor pane may spill sideways over the nav or the side panel
// (popovers and dialogs are positioned on purpose and are skipped).
async function paneSpill(page, label) {
  const main = await page.getByRole("main").elementHandle();
  if (!main) return;
  const spills = await main.evaluate((pane) => {
    const box = pane.getBoundingClientRect();
    const out = [];
    const walk = (el) => {
      const style = getComputedStyle(el);
      if (style.position === "fixed" || style.position === "absolute") return;
      if (el.tagName === "DIALOG") return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1))
        out.push(
          `${el.tagName.toLowerCase()} [${Math.round(r.left)}..${Math.round(r.right)}] outside [${Math.round(box.left)}..${Math.round(box.right)}] "${(el.innerText || "").slice(0, 30)}"`
        );
      if (/(auto|scroll|hidden)/.test(style.overflowX)) return;
      for (const child of el.children) walk(child);
    };
    for (const child of pane.children) walk(child);
    return out.slice(0, 4);
  });
  if (spills.length)
    findings.push(
      `${label}: spills out of the editor pane: ${spills.join(" | ")}`
    );
}

// Editor tabs rest on the bar's bottom line, also when the tools wrap onto a line above.
async function tabsOnBottomLine(page, label) {
  const tabs = page.getByRole("tablist", { name: "Open articles" });
  if (!(await tabs.count())) return;
  const gap = await tabs.evaluate((list) => {
    const bar = list.parentElement.parentElement;
    const line =
      bar.getBoundingClientRect().bottom -
      parseFloat(getComputedStyle(bar).borderBottomWidth);
    return line - list.getBoundingClientRect().bottom;
  });
  if (Math.abs(gap) > 1)
    findings.push(`${label}: tabs are ${gap.toFixed(1)}px off the bottom line`);
}

async function axe(page, label) {
  const r = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of r.violations)
    findings.push(
      `${label}: axe ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(" ")}`
    );
}

async function check(page, w, name, { doAxe } = {}) {
  const label = `${w}px ${name}`;
  await page.waitForTimeout(350);
  await overflow(page, label);
  await paneSpill(page, label);
  await tabsOnBottomLine(page, label);
  if (doAxe) await axe(page, label);
  await page.screenshot({ path: `${SHOTS}/${w}-${name}.png`, fullPage: true });
}

(async () => {
  require("fs").mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();
  const setup = await browser.newContext();
  const sp = await setup.newPage();
  await sp.goto(BASE + "/sign-in");
  await sp.getByLabel("Email").fill(process.env.VAULT_E2E_EMAIL);
  await sp.getByLabel("Password").fill(process.env.VAULT_E2E_PASSWORD);
  await sp.getByRole("button", { name: "Sign in" }).click();
  await sp.waitForURL(BASE + "/");
  const storage = await setup.storageState();

  const project = (
    await api(sp, "POST", "/v1/projects", {
      name: `${PROJECT} — a project with a fairly long name`
    })
  ).json.results[0];
  const article = (
    await api(sp, "POST", "/v1/articles", {
      projectId: project.id,
      title: "Why slow websites lose readers"
    })
  ).json.results[0];
  const piece = (
    await api(sp, "POST", "/v1/inspo/pieces", {
      __form: {
        projectId: project.id,
        type: "ARTICLE",
        title:
          "The case for calm technology and the very long title of an essay",
        sourceUrl:
          "https://example.com/a/very/long/path/that/keeps/going/and/going/calm-technology-essay",
        excerpt:
          "Technology should require the smallest possible amount of attention. It should inform and create calm."
      }
    })
  ).json.results[0];
  await api(sp, "POST", "/v1/inspo/pieces", {
    __form: {
      projectId: project.id,
      type: "LINK",
      title: "Web performance budget",
      sourceUrl: "https://example.com/perf"
    }
  });
  await api(sp, "POST", "/v1/inspo/links", {
    articleId: article.id,
    pieceId: piece.id
  });
  const comment = (
    await api(sp, "POST", "/v1/comments", {
      articleId: article.id,
      quote: "readers leave",
      body: "Add the number from the study here."
    })
  ).json.results[0];
  await api(sp, "POST", "/v1/comments", {
    pieceId: piece.id,
    body: "Quote this in the intro."
  });
  const longWord =
    "Supercalifragilisticexpialidociousandthensomeextralongunbrokenwordthatcouldoverflow";
  await api(sp, "PATCH", "/v1/articles/" + article.id, {
    title: article.title,
    contentJson: {
      type: "doc",
      content: [
        para("When a page takes more than three seconds to load, many "),
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Most " },
            {
              type: "text",
              text: "readers leave",
              marks: [{ type: "comment", attrs: { commentId: comment.id } }]
            },
            {
              type: "text",
              text: " before the first paragraph appears, which is really very unfortunate for the writer who utilized every trick."
            }
          ]
        },
        para(
          "The article was written by a team that was asked to make it faster, and the results were measured carefully over a number of weeks across many different devices and networks in several countries."
        ),
        para(
          longWord +
            " https://example.com/an/extremely/long/url/without/any/spaces/that/might/break/the/reading/column/layout"
        ),
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "What to do about it" }]
        },
        {
          type: "bulletList",
          content: [
            { type: "listItem", content: [para("Ship less JavaScript.")] },
            { type: "listItem", content: [para("Compress images.")] }
          ]
        },
        { type: "blockquote", content: [para("Speed is a feature.")] }
      ]
    }
  });
  await setup.close();

  for (const [w, h] of WIDTHS) {
    const anon = await browser.newContext({
      colorScheme: COLOR_SCHEME,
      viewport: { width: w, height: h }
    });
    const ap = await anon.newPage();
    await ap.goto(BASE + "/sign-in");
    await ap.getByLabel("Email").waitFor();
    await check(ap, w, "sign-in", { doAxe: w === 360 || w === 1280 });
    await ap.goto(BASE + "/sign-up");
    await ap.getByLabel("Name").waitFor();
    await check(ap, w, "sign-up", { doAxe: w === 360 });
    await anon.close();

    const ctx = await browser.newContext({
      colorScheme: COLOR_SCHEME,
      viewport: { width: w, height: h },
      storageState: storage
    });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => findings.push(`${w}px pageerror ${e.message}`));
    await page.goto(BASE + "/");
    await page.getByRole("button", { name: "Sign out" }).waitFor();
    const projectButton = page
      .getByRole("button", { name: new RegExp("^" + PROJECT) })
      .first();
    await projectButton.click();
    const articleButton = page
      .getByRole("button", { name: "Why slow websites lose readers" })
      .first();
    await articleButton.waitFor();
    await articleButton.click();
    await page
      .getByRole("tab", { name: /Readability/ })
      .first()
      .waitFor();
    await page.waitForTimeout(800);
    await check(page, w, "article-readability", { doAxe: true });

    const step = async (name, fn) => {
      try {
        await fn();
      } catch (e) {
        findings.push(
          `${w}px STEP ${name} failed: ${e.message.split("\n")[0]}`
        );
        await page.keyboard.press("Escape").catch(() => {});
      }
    };
    await step("inspo", async () => {
      await page.getByRole("tab", { name: /Inspo/ }).click({ timeout: 5000 });
      await page.getByRole("group", { name: /Inspo graph/ }).waitFor();
      await page.waitForTimeout(800);
      await check(page, w, "inspo", { doAxe: w === 360 || w === 1280 });
    });
    await step("add-inspo", async () => {
      await page.getByRole("button", { name: /Add to Inspo/ }).click();
      await page.getByRole("dialog").waitFor();
      await check(page, w, "add-inspo-dialog", { doAxe: w === 360 });
      await page.keyboard.press("Escape");
    });
    await step("piece", async () => {
      await page
        .getByRole("button", { name: /^Article: The case for calm/ })
        .click();
      await page.getByRole("heading", { name: /The case for calm/ }).waitFor();
      await check(page, w, "piece-tab", { doAxe: w === 360 || w === 1280 });
    });
    await step("comments", async () => {
      await page.getByRole("tab", { name: /Comments/ }).click();
      await page.waitForTimeout(400);
      await check(page, w, "comments-panel", {
        doAxe: w === 360 || w === 1280
      });
    });
    await step("thread", async () => {
      await page
        .getByRole("tab", { name: "Why slow websites lose readers" })
        .click({ timeout: 5000 });
      const bubble = page
        .getByRole("button", { name: /comment/i })
        .filter({ hasText: /\d/ })
        .first();
      if (await bubble.count()) {
        await bubble.click();
        await page.waitForTimeout(300);
        await check(page, w, "comment-thread", { doAxe: w === 360 });
      } else findings.push(`${w}px: comment bubble not found`);
    });
    await step("focus", async () => {
      await page.getByRole("button", { name: "Focus mode" }).click();
      await check(page, w, "focus-mode");
      await page.getByRole("button", { name: "Exit focus mode" }).click();
    });

    if (w >= 900) {
      await page.getByRole("button", { name: "Collapse projects" }).click();
      await check(page, w, "nav-collapsed");
      await page.getByRole("button", { name: "Expand projects" }).click();
    }
    await ctx.close();
  }
  const cleanup = await browser.newContext({ storageState: storage });
  const cp = await cleanup.newPage();
  await cp.goto(BASE + "/");
  await api(cp, "DELETE", "/v1/projects/" + project.id);
  await browser.close();
  console.log(findings.length ? findings.join("\n") : "NO FINDINGS");
})().catch((e) => {
  // The test project stays behind after a failure: delete "Responsive check …" by hand.
  console.error("FAILED", e.message.split("\n").slice(0, 6).join("\n"));
  console.log(findings.join("\n"));
  process.exit(1);
});
