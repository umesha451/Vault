package com.vault.auth.service;

import com.vault.user.model.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/** Signs a user in for the rest of the browser session (session cookie). */
public interface AuthSessionService {

	void startSession(User user, HttpServletRequest request, HttpServletResponse response);

}
