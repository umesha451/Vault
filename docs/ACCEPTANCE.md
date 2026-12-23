# Vault v1 — acceptance criteria

Source: *Vault — Product Requirements Document* (19 Dec 2026). A requirement is **done only when every
criterion under it is ticked**, and each tick names the automated test or manual check that proves it.
Do not mark a task complete, close a phase or claim v1 is finished while any box below is unticked.

Status key: ✅ met (evidence given) · 🟡 partly met · ⬜ not started · 🔒 needs an owner decision or
access the code alone can't provide (hosting, backups).

## Functional requirements

### FR-1 Projects (P0) ✅
- [x] Create a project from the left sidebar — `ProjectControllerIntegrationTest`, `WorkspaceShell.test`
- [x] Rename a project (⋯ menu) — `ProjectControllerIntegrationTest`
- [x] Delete a project (⋯ menu, confirm dialog) — `ProjectControllerIntegrationTest`
- [x] Project tree expands to list its articles — `ProjectTree` tests

### FR-2 Rich-text editor on a 680 px column (P0) ✅
- [x] Headings, bold, italic, lists and quotes via keyboard and Markdown shortcuts (TipTap StarterKit);
      list markers restored (Tailwind preflight had removed them) — `design/responsive-360-article.png`
- [x] Reading column max 680 px, Charter 18 px, line-height 1.8
- [x] Formatting is reachable without knowing shortcuts: a selection toolbar with heading, bold, italic,
      link, bulleted list, numbered list and quote buttons, each with an `aria-label` (and `aria-pressed`,
      tooltips naming the shortcut). Keyboard: Alt+F10 enters the toolbar, arrows/Home/End move, Escape
      returns to the text. Sits above the selection, Comment below; fits at 360 px; axe zero violations
      — `frontend/e2e/formatting-toolbar.js` (31 checks), `design/fr2-toolbar.png`, `design/fr2-toolbar-360.png`
- [x] Add, edit and remove a link on selected text (toolbar button + Ctrl+K); links open safely
      (`rel="noopener noreferrer"`) — Ctrl+K on a selection adds, inside a link edits (prefilled);
      Remove link / empty + Apply unlinks; only http(s) and mailto are stored (`javascript:` etc. refused,
      bare domains get https://); `target="_blank" rel="noopener noreferrer nofollow"`, kept after reload;
      clicking a link while writing does not navigate — `articleUtils.test.ts`, `formatting-toolbar.js`,
      `design/fr2-link-edit.png`

### FR-3 Autosave (P0) ✅
- [x] Saves 1 s after the last keystroke (≤ 2 s) — `useArticleAutosave` tests
- [x] Status shows "Saving…" then "Saved · <time>" with `role="status"` — `ArticleEditor` tests

### FR-4 Editor tabs (P0) ✅
- [x] Open, switch, close (Ctrl+W), new (Ctrl+T, Alt+T) — `workspaceStore` + `WorkspaceShell` tests
- [x] Ctrl+Shift+T reopens the last closed tab at its original index — `workspaceStore` tests
- [x] Undo toast on close — `useCloseTab` tests

### FR-5 Add Inspo (P0) ✅
- [x] Link, YouTube URL, excerpt and image (PNG/JPG/WebP, max 10 MB, checked on client and server)
- [x] Adding a link or article URL fetches the public page title and site name on the server
      (og:title → twitter:title → `<title>`; og:site_name, else the host). Leaving the link field in
      Add to Inspo fills an editable title; a typed title is kept. A piece added with no title gets one
      from the page. — `HttpLinkPreviewClientTest`, `LinkPreviewIntegrationTest`, `AddInspoDialog.test.tsx`,
      `design/fr5-link-preview.png`, `design/fr5-piece-site-name.png`
- [x] The fetch has a short timeout (≤ 5 s) and a response-size cap; on failure the URL becomes the title
      — `vault.link-preview` (5 s, 512 KB, 3 redirects); tests for the timeout, byte cap, 404, non-HTML,
      closed port and redirect loop
- [x] Only http/https URLs to public hosts are fetched (no localhost / private-network addresses)
      — `PublicAddressPolicyTest` (28 cases), every redirect hop re-checked, private host refused with zero
      requests sent. Known limit: DNS rebinding between the check and the connect (documented in
      `HttpLinkPreviewClient`)
- [x] Only the page title and source are read; article text is never sent anywhere — the request is a
      plain GET of the URL with a generic `VaultLinkPreview/1.0` user agent, no cookies or body; only the
      title and site name are kept

### FR-6 Readability analysis (P0) ✅
- [x] Debounced analysis on every change: grade, words, sentences, paragraphs, reading time — engine tests

### FR-7 Issue highlights with fixes (P0) ✅
- [x] Very hard, hard, simpler word, adverb/weakener, passive voice, each with a fix — engine tests
- [x] Highlights sit on the text: boxes centred on the glyphs, no notches between adjacent segments
      (fixed a broken descent metric in the bundled Charter files) — `design/highlights-placement.png`

### FR-8 Side panel (P0) ✅
- [x] Icon tabs Readability (default), Inspo, Comments; one toolbar toggle (Ctrl+Alt+B) with Undo toast

### FR-9 Inspo graph (P0) ✅
- [x] Article hub, neutral piece nodes, selected node ringed, click opens the piece as a tab
- [x] Node labels never overlap and stay inside the panel: laid out in the measured box size with
      label-sized collision (116 × 60 px blocks) — `inspoUtils.test.ts` (2–12 pieces, narrow and wide
      boxes), real-browser check at 390–1440 px, `design/graph-labels-1280.png`, `design/graph-labels-390.png`

### FR-10 Comments on text (P0) ✅
- [x] Bubble with reply count beside the paragraph; thread below it; reply, resolve, Undo

### FR-11 Comments view (P0) ✅
- [x] Lists open text and Inspo comments with "Show in article" / "Open piece"

### FR-12 Comments on Inspo pieces (P1) ✅

### FR-13 Grade and save status always in the tab bar (P0) ✅

### FR-14 Highlight-colour and comments toggles (P1) ✅
- [x] Highlight toggle turns article highlights off; comments toggle hides bubbles and threads
- [x] Highlight toggle also turns the report's colour squares off (labels stay) — component test
      `ReadabilityPanel.test.tsx` (all five kinds; labels, counts and fixes stay) and the toolbar toggle
      round trip in `WorkspaceShell.test.tsx`; both fail if the panel ignores the toggle. Browser:
      squares red/yellow/purple/blue → all `--color-issue-off` — `design/fr14-highlights-on.png`,
      `design/fr14-highlights-off.png`

### FR-15 Focus mode (P1) ✅

### FR-16 Insert into article (P1) ✅

### FR-17 Collapsible left sidebar (P1) ✅

### FR-18 Sign up / sign in (P0) 🟡 (only the production Secure flag is left, blocked on hosting)
- [x] Sign-up page: name, email, password (min 8 chars); accepted only if the email is on the beta
      allow-list (`VAULT_BETA_ALLOWED_EMAILS`), otherwise a clear error — `AuthControllerIntegrationTest`,
      `SignInForm.test` (SignUpForm), Playwright e2e
- [x] Sign-in page; wrong email, unknown email or an account without a password give one generic error —
      `AuthControllerIntegrationTest.signInFailuresAreGeneric`, `SignInForm.test`, Playwright e2e
- [x] Passwords hashed with bcrypt; never returned by the API — `AuthControllerIntegrationTest.passwordIsHashed`,
      `AuthSessionHttpTest`
- [x] Every API call except sign-up/sign-in requires a session; unauthenticated calls get 401 and the app
      shows the sign-in page — `AuthControllerIntegrationTest.anonymousCallsAreRefused`,
      `axiosInterceptor.test`, Playwright e2e
- [x] Each user sees and changes only their own projects, articles, Inspo, comments and images — user B
      gets 404 (or empty lists) on every one of user A's resources — `OwnershipIntegrationTest`, Playwright e2e
- [x] Sign out from the user menu — `AuthControllerIntegrationTest.signOutEndsSession`, Playwright e2e
- [x] Session cookie is HttpOnly and SameSite=Lax; CSRF protection on state-changing calls —
      `AuthSessionHttpTest`, `AuthControllerIntegrationTest.missingCsrfTokenIsRefused`
- [ ] Session cookie is Secure in production — configured (`VAULT_SECURE_COOKIE=true`); verify on the
      hosted HTTPS site 🔒 hosting

### FR-19 Font option per article (P2) ✅
- [x] Serif / sans toggle per article, saved with the article and restored on reload — "Aa" toggle in the
      toolbar (`aria-pressed`); `article.font` column (`vault-ddl-script-v1-article-font.sql`, default SERIF);
      `ArticleControllerIntegrationTest.fontIsSavedPerArticle` (default, switch, kept on title edits, invalid
      value → 400), `ArticleTest`; `e2e/article-font.js` (body and title switch, kept after reload, other
      articles stay serif, content untouched); `design/article-font-sans.png`

### FR-20 Markdown export (P1) ✅
- [x] Export one article as a `.md` file (title as `#` heading, headings, bold, italic, links, lists,
      quotes converted) — "Export as Markdown" in the article's ⋯ menu; `GET /v1/articles/{id}/export`;
      `ArticleMarkdownWriterTest` (headings, marks, merged runs, nested/numbered lists, quotes, rules,
      escaping, file names), `ArticleExportIntegrationTest.exportsArticle`, `fileDownload.test.ts`,
      `frontend/e2e/markdown-export.js`, `design/export-menu.png`
- [x] Export a whole project as a `.zip` of `.md` files (one per article) — project ⋯ menu;
      `GET /v1/projects/{id}/export`; deleted articles left out, same titles get `-2`, empty project gives an
      empty zip — `ArticleExportIntegrationTest.exportsProject`/`exportsEmptyProject`, `markdown-export.js`
- [x] Only the owner can export — another user gets 404 on both —
      `ArticleExportIntegrationTest.onlyOwnerCanExport`

### FR-21 Bookmarklet (P1) ✅
- [x] A page in Vault shows a draggable bookmarklet link with instructions — `/bookmarklet`
      (`BookmarkletGuide`), linked from Add to Inspo; `e2e/bookmarklet.js`; `design/bookmarklet-guide.png`;
      axe zero violations, no overflow at 360 px
- [x] Clicking it on any page saves title, URL and selected text (as excerpt) to the last-used project —
      the bookmarklet opens Vault's own `/clip` page in a small window (nothing runs against the visited
      site; the save uses the Vault session and CSRF token); last-used = the project last selected in the
      workspace; with a selection the piece is an excerpt, else a link (YouTube → video); open Vault
      windows refresh their graph. `e2e/bookmarklet.js` (title, URL, excerpt, type, live refresh)
- [x] A confirmation toast offers Undo and Change project — Undo deletes the piece, Change project moves it
      (FR-22 endpoint) and becomes the next clip's project; `e2e/bookmarklet.js`;
      `design/bookmarklet-saved.png`, `design/bookmarklet-change.png`
- [x] Works only for a signed-in user; does nothing harmful on pages with odd titles/selections — signed out,
      `/clip` sends the visitor to sign-in and returns afterwards (`?next=`, same-site paths only:
      `SignInForm.test.tsx`, `axiosInterceptor.test.ts`); markup titles/selections are stored and shown as
      text, control characters dropped, title cut to 300, `javascript:`/`file:` pages refused, no alert
      fires (`e2e/bookmarklet.js`, 22 checks)

### FR-22 Move an Inspo piece (P1) ✅
- [x] Piece tab offers "Move to project"; the piece, its comments and its graph links follow the move
      (links to articles of the old project are removed) — `PATCH /v1/inspo/pieces/{id}`;
      `InspoPieceMoveIntegrationTest.movesPiece` / `sameProjectKeepsLinks`; `tabsSlice.test.ts` (tab follows
      the piece); `e2e/move-piece.js` (9 checks; `design/move-piece.png`)
- [x] Only to a project the user owns — ownership test: `InspoPieceMoveIntegrationTest.onlyToOwnProject`
      (another user's project → 404 `PROJECT_ERROR_PROJECT_NOT_FOUND`, another user's piece → 404, nothing
      moves); `projectIsRequired` (400)

### Light and dark theme (owner request) ✅
- [x] Follows the device until a theme is chosen; the sun/moon button in the left nav switches it, and
      Light / Dark / System is on the Account page — `useTheme.test.tsx`, `e2e/theme.js`;
      `design/theme-light.png`, `design/theme-dark.png`, `design/theme-picker.png`
- [x] The choice is kept on the browser after a reload (set before the page draws, so no flash) and after
      signing out — `e2e/theme.js` (10 checks)
- [x] Every screen works in both — `e2e/responsive-sweep.js` with `VAULT_E2E_COLOR_SCHEME=light` and `dark`:
      no findings (layout and axe, contrast included); `cross_browser.py` passes on Firefox and WebKit

## Non-functional requirements

| Area | Criterion | Status |
| --- | --- | --- |
| Performance | Readability results ≤ 300 ms after a pause for a 3,000-word article — benchmark test | ✅ The panel reports 200 ms after the last edit (`READABILITY_REPORT_DELAY_MS`); a cold 3,000-word analysis takes a few ms and a keystroke re-analyses only the edited paragraph (per-block cache) — `readabilityEngine.performance.test.ts` (budget asserted, cache checked); in Chromium last keystroke → panel updated ≈ 180 ms (≈ 185 ms with the CPU slowed 4×) — `frontend/e2e/performance.js` |
| Performance | Workspace loads in < 2 s; typing latency < 50 ms — Playwright timing check | ✅ `frontend/e2e/performance.js` on the production build with a 3,000-word article: load (navigation → article text and grade shown) ≈ 0.4 s, 1.7 s with the CPU slowed 4×; typing latency (Event Timing API, key → next paint) p95 ≤ 16 ms, 32 ms with the CPU slowed 4× (was 56 ms before the per-block cache) |
| Reliability | Unsaved text is kept in a local draft cache and restored on reload after a crash or lost connection | ✅ Draft written to localStorage ≤ 300 ms after typing and cleared once the server confirms the save; failed saves retry every 5 s and on reconnect (10 s request timeout, works offline); on reload the draft is restored with a Discard toast, or — if the article was saved elsewhere since — kept aside with a Restore toast; drafts cleared on sign-out and on article/project delete. `useArticleAutosave.test.tsx` (8 tests, mutation-checked), `articleUtils.test.ts`, `frontend/e2e/draft-cache.js` (16 checks: crash, offline, offline + closed tab, conflict, discard, sign-out), screenshots `design/draft-*.png` |
| Security | Passwords bcrypt-hashed; every call checks ownership; uploads type- and size-checked | ✅ `AuthControllerIntegrationTest`, `OwnershipIntegrationTest`, `InspoControllerIntegrationTest` |
| Security | HTTPS only in production | 🔒 hosting |
| Privacy | Article text never sent to third parties; previews fetch only title and source | ✅ FR-5 (plain GET of the link, nothing else sent) |
| Privacy | Work exportable any time (FR-20); a user's data can be deleted on request | ✅ Export: FR-20. Delete: Account page (name in the nav → Account) → password → confirm; `DELETE /v1/users/me` removes the user, their projects with everything in them, their comments and replies (`vault-ddl-script-v1-user-delete-cascade.sql`) and their uploaded files after commit (`UserDeletingEvent`), then ends the session; the browser's tabs and drafts are cleared. `AccountDeleteIntegrationTest` (rows and files gone, other user untouched, session ends, email can't sign in, wrong/missing password deletes nothing, signed-out → 401), `e2e/account-delete.js` (11 checks), axe zero violations; `design/account-delete.png` |
| Accessibility | WCAG 2.x AA: axe-core zero violations on every view, keyboard access, 2 px focus ring | ✅ axe (WCAG 2.1 AA) zero violations in `responsive-sweep.js`, incl. the new sign-in/sign-up pages (re-run at the end) |
| Browsers | Latest two Chrome, Edge, Firefox, Safari — Playwright run on Chromium, Firefox and WebKit | ✅ Chromium (Chrome, Edge): every Playwright script in `frontend/e2e/` passes (move-piece, bookmarklet, article-font, markdown-export, formatting-toolbar, draft-cache, performance, responsive-sweep). Firefox 162 and WebKit (WebKitGTK 2.52, Safari's engine): `frontend/e2e/cross_browser.py` through WebDriver, 16/16 in each — sign in, project, article autosave, readability grade and live highlights, font toggle, Inspo piece from the graph, piece comment, close tab + Undo, reload keeps text, no horizontal scroll at 360 px, axe zero violations (workspace, 360 px, /bookmarklet, /account). Playwright's own Firefox/WebKit builds can't be downloaded in this environment (host blocked), so those two run via WebDriver; real Safari on macOS is still worth a manual pass before launch |
| Responsive | Usable at 360 px wide (no horizontal scroll, all actions reachable); panels stack < 900 px | ✅ `frontend/e2e/responsive-sweep.js` at 360/390/768/899/901/1280/1440 px over sign-in, sign-up, article + readability, Inspo graph, Add to Inspo, piece tab, comments, thread, focus mode, collapsed nav: no overflow or clipped content, editor tabs on the bar’s bottom line; screenshots `design/responsive-*.png` |
| Data | Deleting a project removes its articles, Inspo, comments and uploaded files | ✅ Hard delete: foreign keys cascade (articles, pieces incl. hidden ones, links, comments, replies); `ProjectDeletingEvent` removes uploaded files after commit; a rolled-back delete keeps them; other projects untouched — `ProjectDeleteCascadeIntegrationTest` (fails if file cleanup is off), UI delete checked in Chromium (0 rows, file gone, tabs closed), dialog says it can't be undone — `design/project-delete-dialog.png` |
| Data | Daily database backups | 🔒 hosting |

## Owner decisions still open (from the PRD)
- Hosting platform (Render, Railway or Fly.io) — blocks HTTPS and backups.
- Beta access: invite links, allow-list, or both — the build uses an **email allow-list**
  (`VAULT_BETA_ALLOWED_EMAILS`) until decided.
- Readability formula (ARI default) — decided after the 20-article Hemingway comparison (a process step).
