# Vault diagrams

## Database

From the Liquibase scripts in `backend/src/main/resources/db/changelog/ddl-script/`. Every foreign key is
`ON DELETE CASCADE`, so deleting a user or a project removes everything under it.

```mermaid
erDiagram
    app_user ||--o{ project : owns
    app_user ||--o{ comment : writes
    app_user ||--o{ comment_reply : writes
    project ||--o{ article : contains
    project ||--o{ inspo_piece : collects
    article ||--o{ inspo_link : "is linked by"
    inspo_piece ||--o{ inspo_link : "is linked by"
    article |o--o{ comment : "is discussed in"
    inspo_piece |o--o{ comment : "is discussed in"
    comment ||--o{ comment_reply : has

    app_user {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash "bcrypt"
        timestamptz created_at
    }
    project {
        bigint id PK
        bigint owner_id FK
        varchar name
        boolean is_active
        timestamptz created_at
    }
    article {
        bigint id PK
        bigint project_id FK
        varchar title
        jsonb content_json "TipTap document"
        varchar font "SERIF or SANS"
        boolean is_active "false = deleted"
        timestamptz created_at
        timestamptz updated_at
    }
    inspo_piece {
        bigint id PK
        bigint project_id FK
        varchar type "ARTICLE, IMAGE, VIDEO, LINK"
        varchar title
        varchar source_url
        varchar site_name
        text excerpt
        varchar file_key "uploaded image"
        boolean is_active "false = deleted"
        timestamptz created_at
    }
    inspo_link {
        bigint article_id PK, FK
        bigint piece_id PK, FK
        timestamptz created_at
    }
    comment {
        bigint id PK
        bigint author_id FK
        bigint article_id FK "this or piece_id"
        bigint piece_id FK "this or article_id"
        text quote
        text body
        boolean resolved
        timestamptz created_at
    }
    comment_reply {
        bigint id PK
        bigint comment_id FK
        bigint author_id FK
        text body
        timestamptz created_at
    }
```

- A comment belongs to exactly one article or one Inspo piece (`chk_comment_one_target`).
- The commented words are marked inside `article.content_json` with the comment's id, so the comment moves
  with the text. `comment.quote` keeps the original words for the Comments panel.
- Liquibase's own two bookkeeping tables are left out.

## Architecture

```mermaid
flowchart TB
    subgraph browser["Browser"]
        direction TB
        workspace["<b>workspace</b><br/>tabs, layout, left nav"]
        features["<b>Feature modules</b><br/>auth, article, project,<br/>readability, inspo, comment, user"]
        common["<b>common</b><br/>atoms, theme, i18n, authFetch"]
        storage[("<b>localStorage</b><br/>open tabs, drafts, theme")]
        workspace --> features --> common
        workspace --> storage
        features --> storage
        common --> storage
    end

    next["<b>Next.js server</b> :3000<br/>serves the app, forwards /v1/*"]

    subgraph api["Spring Boot API :8080"]
        direction TB
        security["<b>Spring Security</b><br/>session cookie, CSRF token"]
        controllers["<b>Controllers</b> /v1"]
        services["<b>Services</b><br/>one per endpoint, scoped to the owner"]
        repositories["<b>Repositories</b><br/>JPA, Criteria queries"]
        files["<b>FileStorage</b>"]
        preview["<b>LinkPreviewClient</b>"]
        security --> controllers --> services
        services --> repositories
        services --> files
        services --> preview
    end

    db[("<b>PostgreSQL</b><br/>schema by Liquibase")]
    disk[("<b>Uploads folder</b><br/>images")]
    web["<b>Public web pages</b><br/>title and site name only"]

    common -- "/v1/* with cookies" --> next
    next -- "/v1/*" --> security
    repositories --> db
    files --> disk
    preview --> web
```

- The browser only talks to the Next.js server, so the session and CSRF cookies are first-party.
- Readability is worked out in the browser. Article text goes only to Vault's own API.
- Sessions live in the API's memory: restarting it signs everyone out.
- `FileStorage` is an interface; S3 can replace the folder without touching the services.
