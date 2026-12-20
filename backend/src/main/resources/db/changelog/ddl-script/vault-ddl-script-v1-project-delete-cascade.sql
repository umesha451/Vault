-- liquibase formatted sql

-- changeset vault:vault-ddl-script-v1-project-delete-cascade
-- Deleting a project removes everything in it (PRD: articles, Inspo, comments). Deleting the
-- project row cascades to its articles and pieces, their links, comments and replies.
-- Uploaded files are removed by the application after the transaction commits.
ALTER TABLE article DROP CONSTRAINT article_project_id_fkey,
    ADD CONSTRAINT article_project_id_fkey FOREIGN KEY (project_id) REFERENCES project (id) ON DELETE CASCADE;
ALTER TABLE inspo_piece DROP CONSTRAINT inspo_piece_project_id_fkey,
    ADD CONSTRAINT inspo_piece_project_id_fkey FOREIGN KEY (project_id) REFERENCES project (id) ON DELETE CASCADE;
ALTER TABLE inspo_link DROP CONSTRAINT inspo_link_article_id_fkey,
    ADD CONSTRAINT inspo_link_article_id_fkey FOREIGN KEY (article_id) REFERENCES article (id) ON DELETE CASCADE;
ALTER TABLE inspo_link DROP CONSTRAINT inspo_link_piece_id_fkey,
    ADD CONSTRAINT inspo_link_piece_id_fkey FOREIGN KEY (piece_id) REFERENCES inspo_piece (id) ON DELETE CASCADE;
ALTER TABLE comment DROP CONSTRAINT comment_article_id_fkey,
    ADD CONSTRAINT comment_article_id_fkey FOREIGN KEY (article_id) REFERENCES article (id) ON DELETE CASCADE;
ALTER TABLE comment DROP CONSTRAINT comment_piece_id_fkey,
    ADD CONSTRAINT comment_piece_id_fkey FOREIGN KEY (piece_id) REFERENCES inspo_piece (id) ON DELETE CASCADE;
ALTER TABLE comment_reply DROP CONSTRAINT comment_reply_comment_id_fkey,
    ADD CONSTRAINT comment_reply_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES comment (id) ON DELETE CASCADE;
-- rollback ALTER TABLE article DROP CONSTRAINT article_project_id_fkey, ADD CONSTRAINT article_project_id_fkey FOREIGN KEY (project_id) REFERENCES project (id);
-- rollback ALTER TABLE inspo_piece DROP CONSTRAINT inspo_piece_project_id_fkey, ADD CONSTRAINT inspo_piece_project_id_fkey FOREIGN KEY (project_id) REFERENCES project (id);
-- rollback ALTER TABLE inspo_link DROP CONSTRAINT inspo_link_article_id_fkey, ADD CONSTRAINT inspo_link_article_id_fkey FOREIGN KEY (article_id) REFERENCES article (id);
-- rollback ALTER TABLE inspo_link DROP CONSTRAINT inspo_link_piece_id_fkey, ADD CONSTRAINT inspo_link_piece_id_fkey FOREIGN KEY (piece_id) REFERENCES inspo_piece (id);
-- rollback ALTER TABLE comment DROP CONSTRAINT comment_article_id_fkey, ADD CONSTRAINT comment_article_id_fkey FOREIGN KEY (article_id) REFERENCES article (id);
-- rollback ALTER TABLE comment DROP CONSTRAINT comment_piece_id_fkey, ADD CONSTRAINT comment_piece_id_fkey FOREIGN KEY (piece_id) REFERENCES inspo_piece (id);
-- rollback ALTER TABLE comment_reply DROP CONSTRAINT comment_reply_comment_id_fkey, ADD CONSTRAINT comment_reply_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES comment (id);
