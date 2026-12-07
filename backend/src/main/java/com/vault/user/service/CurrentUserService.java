package com.vault.user.service;

import com.vault.user.model.User;

/**
 * Resolves the user a request acts as. Single-user for now (the seeded user); when auth
 * is added only the implementation changes.
 */
public interface CurrentUserService {

	User getCurrentUser();

}
