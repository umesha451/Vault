package com.vault.user.service.impl;

import com.vault.common.exception.ValidationException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import com.vault.user.constant.UserMessageConstant;
import com.vault.user.event.UserDeletingEvent;
import com.vault.user.model.User;
import com.vault.user.payload.request.DeleteCurrentUserRequestDto;
import com.vault.user.repository.UserDao;
import com.vault.user.service.CurrentUserService;
import com.vault.user.service.DeleteCurrentUserService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Deletes the signed-in user's account and all their data: the database removes their
 * projects (with every article, piece, link, comment and reply in them) and their
 * comments (ON DELETE CASCADE); listeners of {@link UserDeletingEvent} remove uploaded
 * files once the transaction commits. The session is ended the same way as signing out.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteCurrentUserServiceImpl implements DeleteCurrentUserService {

	private final UserDao userDao;

	private final CurrentUserService currentUserService;

	private final PasswordEncoder passwordEncoder;

	private final MessageResolver messageResolver;

	private final ApplicationEventPublisher eventPublisher;

	@Override
	@Transactional
	public ResponseEntityDto deleteCurrentUser(DeleteCurrentUserRequestDto requestDto, HttpServletRequest request)
			throws ServletException {
		log.info("deleteCurrentUser: execution started");

		User user = currentUserService.getCurrentUser();
		if (!passwordEncoder.matches(requestDto.getPassword(), user.getPasswordHash())) {
			throw new ValidationException(UserMessageConstant.USER_ERROR_WRONG_PASSWORD);
		}
		eventPublisher.publishEvent(new UserDeletingEvent(user.getId()));
		userDao.delete(user);
		userDao.flush();
		request.logout();

		String message = messageResolver.resolve(UserMessageConstant.USER_SUCCESS_ACCOUNT_DELETED);

		log.info("deleteCurrentUser: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
