# Vault — design handoff for development

Handoff from the design phase (claude.ai chat, Dec 2026) to development in Claude Code.
Put this file in the repo root (or rename to `CLAUDE.md`) together with `design/vault-b2.html`.

## Product
Vault is a minimal writing app. A user creates **projects**; each project holds **inspiration pieces**
(articles/excerpts, images, YouTube videos, links) and **articles** written in a Hemingway-style editor
with readability analysis and **comments**.

## Final design: B2 (icon tabs, add inside Inspo)
Reference: `design/vault-b2.html` (a design-canvas component; open it to read structure, copy and tokens —
the `{{ }}` holes and `<sc-if>/<sc-for>` tags are template syntax, not production code).

### Layout (desktop)
| Area | Contents |
|---|---|
| Left nav (240px, collapses to an initials rail) | Vault logo · project tree (project → its articles) · New article · New project · user |
| Editor (flex) | Tab bar: article tabs (close ✕, `+` new) · status "✓ Saved · 2 min ago · Grade 8" · toolbar: highlight-colour toggle (highlighter icon), comments toggle, divider, focus mode, side-panel toggle (only one; tooltip "Hide/Show side panel (Ctrl+Alt+B)") · article body |
| Side panel (340px) | Icon tab bar, in this order: **Readability (G8)** → **Inspo (7)** → **Comments (4)**. Opens on Readability by default. |

### Behaviour
- **Tabs**: Ctrl+T new article, Ctrl+W close, Ctrl+Shift+T reopen last closed **in its original position**. Closing shows an Undo toast (~7s).
- **Focus mode**: hides both sidebars; same button restores.
- **Side panel toggle**: single button in the editor toolbar, always in the same place; hiding shows an Undo toast.
- **Inspo view**: dashed "+ Add to Inspo" button at the top; Obsidian-style graph with **neutral grey nodes** (no type colours), the current article as a larger hub node, selected node gets a purple ring. **Clicking a node opens the piece as an editor tab** (no preview card). Piece tab: type + source, title, video/image area, excerpt, "Insert into article", "Comment", "Open original ↗".
- **Readability view**: Grade (white, not coloured) + one-line verdict; stats (words, sentences, paragraphs, reading time); issues list with a concrete fix each: very hard (red), hard (yellow), simpler word (purple), adverbs/weakeners (blue), passive voice.
- **Highlight toggle**: turns highlight colours in the article (and the report's colour squares) on/off.
- **Comments**: a speech-bubble with reply count beside a commented paragraph; click opens the thread **below the paragraph** (reply, Resolve, Close). Resolve is undoable. The Comments view lists all user comments (on article text and on Inspo pieces) with "Show in article →" / "Open piece →".
- Narrow screens (<900px): panels stack.

### Design tokens
- Colours (dark theme; the light values are in `frontend/src/styles/globals.css`): bg `#121117` · panels `#15141B` · nav `#17161D` · cards `#1A1921` · borders `#26242E`/`#2A2833` · text `#E6E3EE` · strong `#F1EEF7` · muted `#9A96A8` · faint `#8E8A9D` (≥4.5:1) · accent `#A78BFA` · accent bg `#2A2240` · primary button `#6D4AE8` (white text).
- Highlights: yellow `rgba(234,179,8,.20)` · red `rgba(239,68,68,.20)` · purple `rgba(167,139,250,.30)` · blue `rgba(96,165,250,.20)`.
- Type: UI **Inter** (400/500/600); article **Charter** (open-source "Charter" webfont, npm `charter-webfont`). Scale: 12 / 13 / 14 / 18 / 24 / 36 px. Article column ≤ 680px, line-height 1.8.
- Icons: stroke SVG (1.8–2px), no emoji. Icon buttons 32px, radius 8. Focus ring 2px `#A78BFA`.

### Accessibility (from the UI audit — keep these)
Real `<button>`/`<a>`/`<input>` with labels; `aria-label` + tooltip on icon-only buttons; `role="tablist"/"tab"` + `aria-selected`; `role="status"` on toasts and save status; contrast ≥ 4.5:1; keyboard reachable everything.

## Decisions log (why things are the way they are)
- Sidebar Inspo/Write buttons (v1) → replaced by an Obsidian-style workspace (graph + editor tabs).
- Stacked accordion (A) vs icon tabs (B) → **B2 chosen**: quieter, each tool gets full panel height, familiar sidebar-tab pattern.
- "+ Add" lives only inside Inspo (actions belong to the view they act on).
- Notion-style always-visible margin comment cards were tried and **rejected** — keep bubbles + inline thread.
- Graph colours dropped; Grade kept white; Readability opens first so highlights are explained.
- One side-panel toggle in a fixed spot (Obsidian/VS Code/Google Docs pattern).
- Hemingway Editor has no public API → readability checks are implemented in-app.

## Back burner
- Find reference articles from inside Vault via integrations with other apps.
- Page-level comments and a Resolved filter (Notion-style) — optional later.
- Drag-to-split tabs, stacked tabs — out of scope for v1.

## Suggested stack (not yet confirmed — decide first)
- **Backend**: Spring Boot 3 (Java 21), REST, PostgreSQL, Flyway, Spring Security (JWT or session).
- **Frontend**: React + TypeScript (Vite), a rich-text editor (TipTap/ProseMirror) for the article + comment anchors/highlight marks, a small graph lib (e.g. react-force-graph or d3-force) for Inspo.
- **Storage**: object storage (S3-compatible / local in dev) for uploaded images.

### Starter data model
- `User(id, name, email)`
- `Project(id, ownerId, name, createdAt)`
- `Article(id, projectId, title, contentJson, updatedAt)`
- `InspoPiece(id, projectId, type[ARTICLE|IMAGE|VIDEO|LINK], title, sourceUrl, excerpt, fileKey)`
- `InspoLink(articleId, pieceId)` — edges for the graph
- `Comment(id, authorId, articleId?, pieceId?, anchorFrom?, anchorTo?, quote, body, resolved, createdAt)` + `CommentReply(id, commentId, authorId, body, createdAt)`

### Readability engine (in-app)
Sentence/word splitting → per-sentence grade (Automated Readability Index or Flesch-Kincaid); flag "hard" (grade ≥ 10) and "very hard" (≥ 14); adverb list (-ly + common weakeners: really, very, just…); simpler-word dictionary (utilize→use…); passive voice heuristic (be-verb + past participle). Return ranges for editor highlights + summary stats.

## Open questions for the first dev session
1. Repo name (e.g. `vault`) and public/private.
2. Confirm stack above (or alternatives).
3. Auth needed for v1, or single-user local first?
4. MVP scope — suggested order: projects + articles editor → readability → inspo pieces + graph → comments.
