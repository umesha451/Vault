# Vault technical reference

Database tables, API endpoints, error keys and settings. Diagrams are in [DIAGRAMS.md](DIAGRAMS.md).
With the backend running, <http://localhost:8080/swagger-ui.html> lists the same API and lets you try it.

## Database

PostgreSQL. The schema is created by the Liquibase scripts in
`backend/src/main/resources/db/changelog/ddl-script/`; never edit a script that has already run.
Every `id` is a generated `bigint`. Times are `timestamptz` and default to now.
Every foreign key is `ON DELETE CASCADE` and, except the two `author_id` columns, indexed.

### app_user

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| name | varchar(120) | no | |
| email | varchar(255) | no | Unique |
| password_hash | varchar(100) | yes | bcrypt |
| created_at | timestamptz | no | |

### project

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| owner_id | bigint | no | → app_user |
| name | varchar(120) | no | |
| is_active | boolean | no | Default true |
| created_at | timestamptz | no | |

### article

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| project_id | bigint | no | → project |
| title | varchar(300) | no | Default empty (untitled) |
| content_json | jsonb | yes | TipTap document; null until first edited |
| font | varchar(10) | no | `SERIF` (default) or `SANS` |
| is_active | boolean | no | False once deleted |
| created_at, updated_at | timestamptz | no | |

### inspo_piece

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| project_id | bigint | no | → project |
| type | varchar(20) | no | `ARTICLE`, `IMAGE`, `VIDEO` or `LINK` |
| title | varchar(300) | no | |
| source_url | varchar(2048) | yes | |
| site_name | varchar(200) | yes | |
| excerpt | text | yes | |
| file_key | varchar(100) | yes | Name of the uploaded image in file storage |
| is_active | boolean | no | False once deleted |
| created_at | timestamptz | no | |

### inspo_link

A line in the Inspo graph. The primary key is both columns together.

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| article_id | bigint | no | → article |
| piece_id | bigint | no | → inspo_piece |
| created_at | timestamptz | no | |

### comment

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| author_id | bigint | no | → app_user |
| article_id | bigint | yes | → article. Exactly one of article_id and piece_id is set |
| piece_id | bigint | yes | → inspo_piece |
| quote | text | yes | The commented words, for article comments |
| body | text | no | |
| resolved | boolean | no | Default false |
| created_at | timestamptz | no | |

### comment_reply

| Column | Type | Null | Notes |
| --- | --- | --- | --- |
| id | bigint | no | Primary key |
| comment_id | bigint | no | → comment |
| author_id | bigint | no | → app_user |
| body | text | no | |
| created_at | timestamptz | no | |

## API

### How every call works

- **Sign-in:** everything except sign-up and sign-in needs the `VAULT_SESSION` cookie, which sign-in sets.
  It lasts 14 days without use.
- **CSRF:** every POST, PATCH and DELETE must send the `XSRF-TOKEN` cookie's value in the `X-XSRF-TOKEN` header.
- **Ownership:** you only reach your own data. Someone else's id answers 404, the same as one that doesn't exist.
- **Format:** JSON, in one envelope. `results` always holds one item:

```json
{ "status": "successful", "results": [{ "id": 1, "name": "Essays" }] }
```

```json
{
  "status": "unsuccessful",
  "results": [{ "messageKey": "ARTICLE_ERROR_ARTICLE_NOT_FOUND", "message": "The article could not be found." }]
}
```

Creating answers 201 and everything else 200. In the tables, `*` marks a required field and "message" means
`{ message }`.

### Sign-in and account

| Endpoint | Send | Get back |
| --- | --- | --- |
| `POST /v1/auth/sign-up` | name\* (120), email\* (255), password\* (8 to 72) | id, name, email. Also signs in. Only allow-listed emails |
| `POST /v1/auth/sign-in` | email\*, password\* | id, name, email |
| `POST /v1/auth/sign-out` | | Empty 200 |
| `GET /v1/users/me` | | id, name, email |
| `DELETE /v1/users/me` | password\* | message. Deletes the account and all its data |

### Projects

| Endpoint | Send | Get back |
| --- | --- | --- |
| `GET /v1/projects` | | projects: [id, name, articles: [id, title]] |
| `POST /v1/projects` | name\* (120) | id, name, createdAt |
| `PATCH /v1/projects/{id}` | name\* (120) | id, name |
| `DELETE /v1/projects/{id}` | | message. Permanently deletes everything in it, uploads included |
| `GET /v1/projects/{id}/export` | | A `.zip` of Markdown files |

### Articles

| Endpoint | Send | Get back |
| --- | --- | --- |
| `POST /v1/articles` | projectId\*, title (300) | id, projectId, title, updatedAt |
| `GET /v1/articles/{id}` | | id, projectId, title, contentJson, font, updatedAt |
| `PATCH /v1/articles/{id}` | title, contentJson, font (any of them) | id, title, font, updatedAt. Used by autosave |
| `DELETE /v1/articles/{id}` | | message. Hidden, not erased |
| `GET /v1/articles/{id}/export` | | A `.md` file |

### Inspo

| Endpoint | Send | Get back |
| --- | --- | --- |
| `POST /v1/inspo/pieces` | Form data: projectId\*, type\*, title (300), sourceUrl (2048), siteName (200), excerpt (20,000), file | id, projectId, type, title, siteName |
| `GET /v1/inspo/pieces/{id}` | | id, projectId, type, title, siteName, sourceUrl, excerpt, isImageAvailable, createdAt |
| `GET /v1/inspo/pieces/{id}/image` | | The image itself |
| `PATCH /v1/inspo/pieces/{id}` | projectId\* | id, projectId. Moves it to another project |
| `DELETE /v1/inspo/pieces/{id}` | | message. Hidden, not erased |
| `GET /v1/inspo/graph?projectId=&articleId=` | Both\* | nodes: [id, type, title, isLinked] |
| `POST /v1/inspo/links` | articleId\*, pieceId\* | articleId, pieceId |
| `GET /v1/inspo/link-preview?url=` | url\* | url, title, siteName, isFallback (true when the page couldn't be read) |

What each type needs: `ARTICLE` an excerpt, `IMAGE` a file (PNG, JPEG, GIF or WebP, up to 10 MB), `VIDEO` a
YouTube link, `LINK` a web link. The title is optional when there is a source link, since the server reads it
from the page.

### Comments

| Endpoint | Send | Get back |
| --- | --- | --- |
| `GET /v1/comments?projectId=` | projectId\* | comments: [id, target, articleId, pieceId, targetTitle, quote, body, authorId, replyCount, createdAt]. Open ones, newest first |
| `GET /v1/comments/{id}` | | id, target, articleId, pieceId, quote, body, authorId, isResolved, createdAt, replies: [id, authorId, body, createdAt] |
| `POST /v1/comments` | articleId or pieceId\*, quote (2,000, required for articles), body\* (5,000) | id, target, articleId, pieceId, quote, body, createdAt |
| `POST /v1/comments/{id}/replies` | body\* (5,000) | id, commentId, body, createdAt |
| `PATCH /v1/comments/{id}/resolve` | | id, isResolved |
| `PATCH /v1/comments/{id}/reopen` | | id, isResolved |

### Error keys

| Status | Keys |
| --- | --- |
| 400 | `COMMON_ERROR_VALIDATION`, `COMMON_ERROR_MALFORMED_REQUEST`, `COMMON_ERROR_FILE_TOO_LARGE`, `AUTH_ERROR_EMAIL_NOT_INVITED`, `AUTH_ERROR_EMAIL_TAKEN`, `USER_ERROR_WRONG_PASSWORD`, `INSPO_ERROR_SOURCE_URL_REQUIRED`, `INSPO_ERROR_YOUTUBE_URL_REQUIRED`, `INSPO_ERROR_EXCERPT_REQUIRED`, `INSPO_ERROR_IMAGE_REQUIRED`, `INSPO_ERROR_FILE_NOT_ALLOWED`, `INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE`, `INSPO_ERROR_TITLE_REQUIRED`, `INSPO_ERROR_URL_INVALID`, `COMMENT_ERROR_TARGET_REQUIRED`, `COMMENT_ERROR_QUOTE_REQUIRED` |
| 401 | `AUTH_ERROR_UNAUTHENTICATED`, `AUTH_ERROR_INVALID_CREDENTIALS`, `USER_ERROR_CURRENT_USER_NOT_FOUND` |
| 403 | `AUTH_ERROR_FORBIDDEN` (missing or wrong CSRF token) |
| 404 | `COMMON_ERROR_RESOURCE_NOT_FOUND`, `COMMON_ERROR_FILE_NOT_FOUND`, `PROJECT_ERROR_PROJECT_NOT_FOUND`, `ARTICLE_ERROR_ARTICLE_NOT_FOUND`, `INSPO_ERROR_PIECE_NOT_FOUND`, `INSPO_ERROR_IMAGE_NOT_FOUND`, `INSPO_ERROR_LINK_TARGET_NOT_FOUND`, `COMMENT_ERROR_COMMENT_NOT_FOUND` |
| 500 | `COMMON_ERROR_INTERNAL`, `COMMON_ERROR_FILE_STORAGE` |

## Settings

Environment variables the backend reads. The defaults suit local development.

| Variable | Default | What it sets |
| --- | --- | --- |
| `VAULT_DB_URL` | `jdbc:postgresql://localhost:5432/vault` | Database address |
| `VAULT_DB_USERNAME`, `VAULT_DB_PASSWORD` | `vault` | Database login |
| `VAULT_BETA_ALLOWED_EMAILS` | `me@vault.local` | Who may sign up, separated by commas |
| `VAULT_FRONTEND_ORIGIN` | `http://localhost:3000` | Site allowed to call the API directly |
| `VAULT_STORAGE_DIR` | `./data/uploads` | Folder for uploaded images |
| `VAULT_SECURE_COOKIE` | `false` | Set to `true` on HTTPS |
