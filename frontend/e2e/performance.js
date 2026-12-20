/**
 * Performance NFRs, measured in Chromium against the production build:
 *   - workspace loads in < 2 s (navigation start → editor showing the article and its grade)
 *   - typing latency < 50 ms (Event Timing API: key press → next paint, p95 and max)
 *   - readability results ≤ 300 ms after a pause (last keystroke → panel updated)
 * on a 3,000-word article. Creates a project "Performance check" and deletes it afterwards.
 *   VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… node e2e/performance.js
 * Set VAULT_E2E_CPU_THROTTLE=4 to repeat the run on a slowed-down CPU (informational).
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_EMAIL;
const PASSWORD = process.env.VAULT_E2E_PASSWORD;
const THROTTLE = Number(process.env.VAULT_E2E_CPU_THROTTLE || 1);
const { chromium } = require("playwright");
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};

const SENTENCES = [
  "The web was once a quiet place where pages loaded quickly and readers stayed for the words.",
  "Now it is really very loud.",
  "Every page we visit is utilized by dozens of scripts that are loaded in order to track us across the network, which is a practice that has been criticized by many writers who believe that respect for the reader should come first.",
  "We should simply write less code.",
  "Pages were built by people who cared, and they were read by people who had time."
];
const paragraph = {
  type: "paragraph",
  content: [{ type: "text", text: SENTENCES.join(" ") }]
};
const WORDS_PER_PARAGRAPH = SENTENCES.join(" ").split(/\s+/).length;
const DOC = {
  type: "doc",
  content: Array.from(
    { length: Math.ceil(3000 / WORDS_PER_PARAGRAPH) },
    () => paragraph
  )
};

const api = (page, method, url, body) =>
  page.evaluate(
    async ({ method, url, body }) => {
      const token = decodeURIComponent(
        (
          document.cookie
            .split("; ")
            .find((c) => c.startsWith("XSRF-TOKEN=")) || ""
        ).split("=")[1] || ""
      );
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "X-XSRF-TOKEN": token },
        body: body && JSON.stringify(body)
      });
      return response.json();
    },
    { method, url, body }
  );

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  let p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByRole("button", { name: "Sign out" }).waitFor();

  const project = (
    await api(p, "POST", "/v1/projects", { name: "Performance check" })
  ).results[0];
  const article = (
    await api(p, "POST", "/v1/articles", {
      projectId: project.id,
      title: "Three thousand words"
    })
  ).results[0];
  await api(p, "PATCH", "/v1/articles/" + article.id, { contentJson: DOC });

  // Open the article once so the workspace remembers its tab, as a returning writer's would.
  await p.reload();
  await p
    .getByRole("button", { name: /^Performance check/ })
    .first()
    .click();
  await p
    .getByRole("button", { name: "Three thousand words", exact: true })
    .click();
  await p.getByRole("textbox", { name: "Article body" }).waitFor();
  await p.close();

  const loads = [];
  for (let run = 0; run < 3; run += 1) {
    p = await ctx.newPage();
    if (THROTTLE > 1)
      await (
        await ctx.newCDPSession(p)
      ).send("Emulation.setCPUThrottlingRate", { rate: THROTTLE });
    await p.goto(BASE + "/");
    await p
      .getByRole("textbox", { name: "Article body" })
      .getByText(/Pages were built/)
      .first()
      .waitFor();
    await p
      .getByRole("list", { name: "Statistics" })
      .or(p.getByLabel("Statistics"))
      .getByText(/^3\d{3}$/)
      .waitFor();
    loads.push(await p.evaluate(() => performance.now()));
    if (run < 2) await p.close();
  }
  const load = Math.max(...loads);
  console.log("  load times (ms):", loads.map(Math.round).join(", "));
  ok(
    load < 2000,
    `workspace loads in < 2 s with a 3,000-word article (slowest of 3: ${Math.round(load)} ms)`
  );

  // Typing latency: every key event slower than 16 ms is recorded by the Event Timing API.
  await p.evaluate(() => {
    window.__events = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (
          ["keydown", "keypress", "keyup", "beforeinput", "input"].includes(
            entry.name
          )
        )
          window.__events.push(entry.duration);
      }
    }).observe({ type: "event", durationThreshold: 16, buffered: false });
  });
  const editor = p.getByRole("textbox", { name: "Article body" });
  await editor.click();
  await p.keyboard.press("ControlOrMeta+End");
  const typed =
    " The quick reader moves through these short plain sentences without any trouble at all.";
  await p.keyboard.type(typed, { delay: 40 });
  await p.waitForTimeout(500);
  const slow = (await p.evaluate(() => window.__events)).sort((a, x) => a - x);
  const keyEvents = typed.length * 5; // keydown, keypress, beforeinput, input, keyup
  const p95 =
    slow.length > keyEvents * 0.05
      ? slow[Math.floor(slow.length - keyEvents * 0.05)]
      : 16;
  const max = slow.length ? slow[slow.length - 1] : 16;
  console.log(
    `  key events over 16 ms: ${slow.length} of ~${keyEvents}; p95 ≤ ${Math.round(p95)} ms; max ${Math.round(max)} ms`
  );
  ok(
    p95 < 50,
    `typing latency p95 < 50 ms on a 3,000-word article (${Math.round(p95)} ms)`
  );

  // Readability: time from the last keystroke to the panel showing the new word count.
  const wordsCell = p.getByLabel("Statistics").getByText(/^3\d{3}$/);
  const before = Number(await wordsCell.textContent());
  const delays = [];
  for (let run = 0; run < 5; run += 1) {
    const handle = await wordsCell.elementHandle();
    const waitForChange = handle.evaluate(
      (cell) =>
        new Promise((resolve) => {
          const observer = new MutationObserver(() => {
            observer.disconnect();
            resolve(performance.now());
          });
          observer.observe(cell, {
            characterData: true,
            childList: true,
            subtree: true
          });
        })
    );
    await p.keyboard.type(" word", { delay: 20 });
    const lastKey = await p.evaluate(() => performance.now());
    const changed = await waitForChange;
    delays.push(changed - lastKey);
  }
  const after = Number(
    await p
      .getByLabel("Statistics")
      .getByText(/^3\d{3}$/)
      .textContent()
  );
  console.log(
    "  last keystroke → panel (ms):",
    delays.map(Math.round).join(", ")
  );
  ok(
    after === before + 5,
    `panel counted the 5 new words (${before} → ${after})`
  );
  ok(
    Math.max(...delays) <= 300,
    `readability results ≤ 300 ms after a pause (slowest: ${Math.round(Math.max(...delays))} ms)`
  );

  await api(p, "DELETE", "/v1/projects/" + project.id);
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
