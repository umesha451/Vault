# Vault

Minimal writing app: projects → inspiration pieces + articles (Hemingway-style editor, readability, comments).
Product, design and decisions: `VAULT_HANDOFF.md`. Visual reference: `design/vault-b2.html`.
Diagrams: `docs/DIAGRAMS.md`. Tables, endpoints, error keys, settings: `docs/REFERENCE.md`. Update both when the
schema, API or structure changes.

## Stack
- `backend/` — Java 21, Spring Boot 4, PostgreSQL, Liquibase, JPA (+ Criteria metamodel), MapStruct, Lombok.
- `frontend/` — Next.js (pages router; the Next server proxies `/v1/*` to the API), React 19, TypeScript, TanStack Query, axios (`authFetch`), zustand,
  Formik + Yup, Tailwind 4, react-i18next, luxon, TipTap (editor), d3-force (Inspo graph layout).
- `docker-compose.yml` — Postgres for local dev. Uploaded images go to `backend/data/uploads`
  (`FileStorage` / `LocalFileStorage`; an S3 implementation can replace it).

## Conventions
Follow the **skapp-backend-standards** and **skapp-frontend-standards** skills. Vault-specific notes:
- No enterprise / `Ep*` / `src/fallback` split: everything lives in `com.vault.<module>` and `src/community/<module>`.
- No `@rootcodelabs/skapp-ui`: use the Vault atoms in `src/community/common/components/atoms`.
- Auth: Spring Security session cookie (`VAULT_SESSION`) + SPA CSRF (`XSRF-TOKEN` cookie → `X-XSRF-TOKEN`
  header). The session principal is the user id; services get the user from `CurrentUserService` and scope
  every query by owner. Sign-up is limited to `vault.beta-allowed-emails`. Integration tests use
  `@VaultIntegrationTest` (signed in as the seeded user, CSRF included).
- Message enums are one per module (`CommonMessageConstant`, …), keys `api.error.<module>.<kebab>`, text in
  `backend/src/main/resources/messages/vault-messages.properties`.
- Design tokens live in `frontend/src/styles/globals.css` (`--color-*`). No colour literals in components.
  Each colour is `light-dark(light, dark)`; give new ones both values and check both themes. The choice lives in
  `themeStore` and is applied to `<html data-theme>` by `THEME_SCRIPT` (before paint) and `useTheme`.
- Accessibility: keep axe-core at zero violations; editor tabs follow the WAI-ARIA tabs pattern (Delete
  closes the focused tab), dialogs use the native modal `<dialog>`.

Architecture:
- Backend entities own their state changes (`Project.create/rename`, `Article.createIn/update/deactivate`);
  no public setters. Services orchestrate: load (ownership-scoped), call domain methods, save, map.
- Deleting a project is a hard delete: foreign keys cascade (articles, pieces, links, comments, replies) and
  `ProjectDeletingEvent` listeners remove what the database cannot (uploaded files, after commit).
- User-facing messages go through `MessageResolver` (common), never `MessageSource` directly.
- Frontend layers: `workspace` (composes the screen, owns tabs/layout/nav) → feature modules (`auth`, `article`,
  `project`, `readability`, `inspo`, `comment`, `user`) → `common`. Each feature owns its zustand store.
  Features never import `workspace` and `common` never imports a feature (ESLint `no-restricted-imports`).

Hard rules (summary): one endpoint = one service = one response DTO; one repository method per operation; no
try/catch; no new util classes; frontend never writes `undefined`, no `??`/`||` fallbacks, no DOM query selectors.

## Definition of done
`docs/ACCEPTANCE.md` lists every PRD requirement with acceptance criteria. A task, phase or requirement is
complete only when all of its criteria are ticked there, each with the test or check that proves it. Update
that file in the same commit as the work. Never report v1 (or a requirement) as done while a box is unticked.

## Git
- Commits are attributed to the repository owner only: never add `Co-Authored-By`, `Claude-Session`,
  "Generated with Claude" or any other AI/assistant attribution to commit messages or PR descriptions.

## Commands
```bash
docker compose up -d                       # postgres :5432
cd backend && mvn spring-javaformat:apply && mvn verify
cd backend && mvn spring-boot:run           # http://localhost:8080 (Swagger: /swagger-ui.html)
cd frontend && npm run dev                  # http://localhost:3000
cd frontend && npm run format && npm run check-lint && npm run test
```
Backend tests need a Postgres database `vault_test` (see `backend/src/test/resources/application-test.yml`).
