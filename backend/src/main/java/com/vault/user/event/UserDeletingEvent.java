package com.vault.user.event;

/**
 * Published inside the account-delete transaction, just before the user row is deleted
 * (their projects and everything in them go with it through ON DELETE CASCADE). Listeners
 * clean up what the database cannot, such as uploaded files.
 */
public record UserDeletingEvent(Long userId) {
}
