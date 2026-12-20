# Vault

A minimal writing app: collect inspiration and write articles in a Hemingway-style editor with live
readability checks and comments. Spring Boot + Next.js.

- **Projects** hold articles and inspiration pieces.
- **Editor** with tabs (close with Undo, reopen in place), autosave and focus mode.
- **Readability**: grade, statistics and highlighted issues with a concrete fix each (hard and very hard
  sentences, simpler words, adverbs and weakeners, passive voice), checked as you type.
- **Inspo**: excerpts, images, YouTube videos and links in an Obsidian-style graph around the open
  article; open a piece as a tab and insert it into the article.
- **Comments** on passages (bubble beside the paragraph, thread below it, resolve with Undo) and on pieces.

Design reference: `design/vault-b2.html`. Product decisions: `VAULT_HANDOFF.md`.

## Run it locally

Needs Docker, Java 21 (`JAVA_HOME` pointing at it), Maven and Node 22.

```bash
docker compose up -d                 # PostgreSQL on :5432 (creates vault and vault_test)
cd backend && mvn spring-boot:run    # API on http://localhost:8080, Swagger at /swagger-ui.html
cd frontend && npm install && npm run dev   # app on http://localhost:3000
```

Open http://localhost:3000 and create your account. During the beta only emails in
`VAULT_BETA_ALLOWED_EMAILS` (comma-separated, default `me@vault.local`) can sign up. Signing up with
`me@vault.local` claims the seeded user and keeps its existing projects.

The Next.js server proxies `/v1/*` to the API (`VAULT_API_ORIGIN` in `frontend/.env.*`), so the session
and CSRF cookies are first-party. In production set `VAULT_SECURE_COOKIE=true` (HTTPS only).

Uploaded images are stored in `backend/data/uploads` (set `VAULT_STORAGE_DIR` to change it).

## Tests and checks

```bash
cd backend && mvn verify                  # formatting check + unit and integration tests (uses vault_test)
cd frontend && npm run check-lint         # ESLint (incl. module boundaries) + TypeScript
cd frontend && npm run test               # Jest + Testing Library
```

## Keyboard

| Action | In a browser | Installed app |
|---|---|---|
| New article | Alt+N | Ctrl+T |
| Close tab | Alt+W (or Delete on a focused tab) | Ctrl+W |
| Reopen closed tab | Alt+Shift+T | Ctrl+Shift+T |
| Side panel | Ctrl+Alt+B | Ctrl+Alt+B |
| Move between tabs | ← → Home End | ← → Home End |

On macOS, Cmd stands in for Ctrl and Option for Alt.

## Architecture

**Backend** (`backend/`, Java 21, Spring Boot 4, PostgreSQL, Liquibase, JPA, MapStruct)

- One module per feature (`project`, `article`, `inspo`, `comment`, `user`) plus `common`.
- One endpoint = one service (interface + implementation) = one response DTO; all responses share the
  `ResponseEntityDto` envelope.
- Entities own their state changes (`Project.rename`, `Article.update`, `Comment.resolve`, …); services
  load an ownership-scoped entity, call the domain method, save and map.
- Behaviour lives where it belongs: `InspoPieceType` carries each kind's rules; `FileStorage` is an
  interface (`LocalFileStorage` today, S3 later).
- No try/catch: errors are thrown with a message constant and turned into responses by
  `GlobalExceptionHandler` (`results[0].messageKey` is the API contract).
- Reads that join several tables use one Criteria query (project tree, Inspo graph, comment list).

**Frontend** (`frontend/`, Next.js pages router, React 19, TanStack Query, zustand, TipTap, Tailwind)

- Layers, enforced by ESLint: `workspace` (composes the screen: tabs, layout, nav) → feature modules
  (`auth`, `article`, `project`, `readability`, `inspo`, `comment`, `user`) → `common`.
- Server data lives in React Query (one hook per endpoint); UI state in a zustand store per module.
- The editor is TipTap with three extensions: readability highlights, the comment mark, and comment
  widgets (bubbles and inline threads rendered by React through portals).
- Accessibility: real buttons and labels, the WAI-ARIA tabs pattern, a native modal `<dialog>` for
  dialogs, `role="status"` for toasts and save state; axe-core reports no violations.

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/v1/auth/sign-up`, `/v1/auth/sign-in`, `/v1/auth/sign-out` | Account and session (cookie + CSRF) |
| GET | `/v1/users/me` | Current user |
| GET, POST | `/v1/projects` | Project tree, create project |
| PATCH, DELETE | `/v1/projects/{id}` | Rename, delete (permanent: its articles, Inspo, comments and uploads go too) |
| POST | `/v1/articles` | Create article |
| GET, PATCH, DELETE | `/v1/articles/{id}` | Read, autosave, delete (soft) |
| POST | `/v1/inspo/pieces` | Create piece (multipart, image up to 10 MB) |
| GET, DELETE | `/v1/inspo/pieces/{id}` | Read, delete (soft) |
| GET | `/v1/inspo/pieces/{id}/image` | Piece image |
| GET | `/v1/inspo/graph?projectId&articleId` | Graph around an article |
| POST | `/v1/inspo/links` | Link a piece to an article |
| GET | `/v1/inspo/link-preview?url` | Title and site name of a public page (5 s timeout, private hosts refused) |
| GET, POST | `/v1/comments` | Open comments of a project, create comment |
| GET | `/v1/comments/{id}` | Thread |
| POST | `/v1/comments/{id}/replies` | Reply |
| PATCH | `/v1/comments/{id}/resolve`, `/reopen` | Resolve, undo |

## Known limits

- Sessions are kept in the API's memory, so restarting the API signs everyone out.
- Images are stored on local disk; image type is checked from the upload's declared content type.
- Ctrl+T/W/Shift+T only reach the app when it runs as an installed app; use the Alt shortcuts in a
  browser.
- Readability uses the Automated Readability Index and heuristics (word lists, a passive-voice
  pattern), so it can miss or over-flag.
