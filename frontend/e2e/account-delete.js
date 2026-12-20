/**
 * Privacy check: a user deletes their account from the Account page and every row and file
 * of theirs goes. Uses a second allow-listed account (VAULT_E2E_DELETE_EMAIL, default
 * bee@vault.local), signing it up first when it does not exist yet. That account's data is
 * deleted by the run.
 *   VAULT_E2E_DELETE_PASSWORD=… node e2e/account-delete.js
 */
const BASE = process.env.VAULT_E2E_BASE_URL || "http://localhost:3000";
const EMAIL = process.env.VAULT_E2E_DELETE_EMAIL || "bee@vault.local";
const PASSWORD = process.env.VAULT_E2E_DELETE_PASSWORD;
const SHOTS = process.env.VAULT_E2E_SHOTS || "e2e-shots";
const BROWSER = process.env.VAULT_E2E_BROWSER || "chromium";
const playwright = require("playwright");
const ok = (c, m) => {
  if (!c) throw new Error("FAIL: " + m);
  console.log("ok -", m);
};
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

(async () => {
  const b = await playwright[BROWSER].launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/sign-in");
  // The sign-in page's current-user call sets the CSRF cookie.
  await p.getByLabel("Email").waitFor();
  await p.waitForFunction(() => document.cookie.includes("XSRF-TOKEN"));
  const csrf = async () =>
    (await ctx.cookies()).find((c) => c.name === "XSRF-TOKEN").value;
  const api = async (method, url, options) =>
    p.request.fetch(BASE + url, {
      method,
      headers: { "X-XSRF-TOKEN": await csrf() },
      ...options
    });

  const signUp = await api("POST", "/v1/auth/sign-up", {
    data: { name: "Bee Tester", email: EMAIL, password: PASSWORD }
  });
  if (!signUp.ok()) {
    const signIn = await api("POST", "/v1/auth/sign-in", {
      data: { email: EMAIL, password: PASSWORD }
    });
    ok(signIn.ok(), "signed in as " + EMAIL);
  } else ok(true, "signed up " + EMAIL);

  const json = async (r) => (await r.json()).results[0];
  const project = await json(
    await api("POST", "/v1/projects", { data: { name: "Bee's secrets" } })
  );
  const article = await json(
    await api("POST", "/v1/articles", {
      data: { projectId: project.id, title: "Private draft" }
    })
  );
  const piece = await json(
    await api("POST", "/v1/inspo/pieces", {
      multipart: {
        projectId: String(project.id),
        type: "IMAGE",
        title: "Private image",
        file: { name: "dot.png", mimeType: "image/png", buffer: PNG }
      }
    })
  );
  await api("POST", "/v1/comments", {
    data: { pieceId: piece.id, body: "Private note" }
  });
  const imageUrl = BASE + "/v1/inspo/pieces/" + piece.id + "/image";
  ok((await p.request.get(imageUrl)).ok(), "the uploaded image is served");

  await p.goto(BASE + "/");
  await p.getByRole("link", { name: /^Account settings for / }).click();
  await p.getByRole("heading", { name: "Account", exact: true }).waitFor();
  ok(await p.getByText(EMAIL).isVisible(), "account page shows the email");

  await p.getByRole("button", { name: "Delete account" }).click();
  ok(
    await p.getByText("Enter your password.").isVisible(),
    "the password is required"
  );
  await p.getByLabel("Your password").fill("wrong password");
  await p.getByRole("button", { name: "Delete account" }).click();
  await p
    .getByRole("dialog", { name: "Delete your account?" })
    .getByRole("button", { name: "Delete everything" })
    .click();
  await p.getByText("The password is incorrect.").waitFor();
  ok(true, "a wrong password is refused");
  ok(
    (await api("GET", "/v1/articles/" + article.id)).ok(),
    "nothing was deleted"
  );

  await p.getByLabel("Your password").fill(PASSWORD);
  await p.getByRole("button", { name: "Delete account" }).click();
  const dialog = p.getByRole("dialog", { name: "Delete your account?" });
  await dialog.waitFor();
  await p.screenshot({ path: SHOTS + "/account-delete.png" });
  await dialog.getByRole("button", { name: "Delete everything" }).click();
  await p.waitForURL(/\/sign-in\?accountDeleted=1/);
  await p.getByText("Your account and all its data were deleted.").waitFor();
  ok(true, "lands on sign-in with a confirmation");
  ok(
    !(await p.evaluate(() => localStorage.getItem("vault-workspace"))),
    "this browser's workspace state is cleared"
  );

  ok(
    (await p.request.get(BASE + "/v1/users/me")).status() === 401,
    "the session has ended"
  );
  ok((await p.request.get(imageUrl)).status() === 401, "the image is gone");
  const again = await api("POST", "/v1/auth/sign-in", {
    data: { email: EMAIL, password: PASSWORD }
  });
  ok(again.status() === 401, "the account can no longer sign in");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
