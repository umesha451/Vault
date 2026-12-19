-- liquibase formatted sql

-- changeset vault:vault-ddl-script-v1-user-password
-- Null until the user signs up; the seeded user claims their row by signing up with its email.
ALTER TABLE app_user ADD COLUMN password_hash VARCHAR(100);
-- rollback ALTER TABLE app_user DROP COLUMN password_hash;
