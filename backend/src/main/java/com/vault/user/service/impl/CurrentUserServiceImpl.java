package com.vault.user.service.impl;

import com.vault.common.exception.UnauthorizedException;
import com.vault.user.constant.UserMessageConstant;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reads the signed-in user from the security context. The session stores the user id as
 * the principal (see {@code AuthSessionServiceImpl}).
 */
@Service
@RequiredArgsConstructor
public class CurrentUserServiceImpl implements CurrentUserService {

	private final UserDao userDao;

	@Override
	@Transactional(readOnly = true)
	public User getCurrentUser() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null || !(authentication.getPrincipal() instanceof Long userId)) {
			throw new UnauthorizedException(UserMessageConstant.USER_ERROR_CURRENT_USER_NOT_FOUND);
		}
		return userDao.findById(userId)
			.orElseThrow(() -> new UnauthorizedException(UserMessageConstant.USER_ERROR_CURRENT_USER_NOT_FOUND));
	}

}
