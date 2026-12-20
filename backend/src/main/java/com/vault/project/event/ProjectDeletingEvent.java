package com.vault.project.event;

/**
 * Published inside the delete transaction, just before a project row is deleted (its
 * articles, pieces and comments go with it through ON DELETE CASCADE). Listeners clean up
 * what the database cannot, such as uploaded files.
 */
public record ProjectDeletingEvent(Long projectId) {
}
