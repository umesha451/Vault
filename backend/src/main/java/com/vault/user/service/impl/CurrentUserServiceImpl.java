package com.vault.user.service.impl;

import com.vault.common.config.VaultProperties;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.user.constant.UserMessageConstant;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurrentUserServiceImpl implements CurrentUserService {

	private final UserDao userDao;

	private final VaultProperties vaultProperties;

	@Override
	@Transactional(readOnly = true)
	public User getCurrentUser() {
		return userDao.findByEmail(vaultProperties.singleUserEmail())
			.orElseThrow(() -> new EntityNotFoundException(UserMessageConstant.USER_ERROR_CURRENT_USER_NOT_FOUND));
	}

}
