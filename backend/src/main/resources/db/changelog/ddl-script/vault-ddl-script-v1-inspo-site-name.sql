-- liquibase formatted sql

-- changeset vault:vault-ddl-script-v1-inspo-site-name
-- The source's name from the link preview (og:site_name or the host), shown on the piece.
ALTER TABLE inspo_piece ADD COLUMN site_name VARCHAR(200);
-- rollback ALTER TABLE inspo_piece DROP COLUMN site_name;
