-- liquibase formatted sql

-- changeset vault:vault-dml-script-v1-seed-user
-- Single-user mode: every request acts as this user (vault.single-user-email).
INSERT INTO app_user (name, email) VALUES ('Umesha Liyanage', 'me@vault.local');
-- rollback DELETE FROM app_user WHERE email = 'me@vault.local';
