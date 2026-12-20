-- liquibase formatted sql

-- changeset vault:vault-ddl-script-v1-article-font
-- The typeface chosen for the article (FR-19); existing articles keep the serif default.
ALTER TABLE article ADD COLUMN font VARCHAR(10) NOT NULL DEFAULT 'SERIF'
    CONSTRAINT article_font_check CHECK (font IN ('SERIF', 'SANS'));
-- rollback ALTER TABLE article DROP COLUMN font;
