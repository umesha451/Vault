-- liquibase formatted sql

-- changeset vault:vault-ddl-script-v1-user-delete-cascade
-- Deleting an account removes all of the user's data (PRD privacy): their projects (and,
-- through the project cascade, everything in them) and every comment and reply they wrote.
-- Uploaded files are removed by the application after the transaction commits.
ALTER TABLE project DROP CONSTRAINT project_owner_id_fkey,
    ADD CONSTRAINT project_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app_user (id) ON DELETE CASCADE;
ALTER TABLE comment DROP CONSTRAINT comment_author_id_fkey,
    ADD CONSTRAINT comment_author_id_fkey FOREIGN KEY (author_id) REFERENCES app_user (id) ON DELETE CASCADE;
ALTER TABLE comment_reply DROP CONSTRAINT comment_reply_author_id_fkey,
    ADD CONSTRAINT comment_reply_author_id_fkey FOREIGN KEY (author_id) REFERENCES app_user (id) ON DELETE CASCADE;
-- rollback ALTER TABLE project DROP CONSTRAINT project_owner_id_fkey, ADD CONSTRAINT project_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES app_user (id);
-- rollback ALTER TABLE comment DROP CONSTRAINT comment_author_id_fkey, ADD CONSTRAINT comment_author_id_fkey FOREIGN KEY (author_id) REFERENCES app_user (id);
-- rollback ALTER TABLE comment_reply DROP CONSTRAINT comment_reply_author_id_fkey, ADD CONSTRAINT comment_reply_author_id_fkey FOREIGN KEY (author_id) REFERENCES app_user (id);
