package com.vault.auth.service.impl;

import com.vault.auth.constant.AuthMessageConstant;
import com.vault.auth.mapper.AuthMapper;
import com.vault.auth.payload.request.SignInRequestDto;
import com.vault.auth.payload.response.SignInResponseDto;
import com.vault.auth.service.AuthSessionService;
import com.vault.auth.service.SignInService;
import com.vault.common.exception.UnauthorizedException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

/**
 * Checks email and password. Unknown emails, unclaimed rows and wrong passwords all give
 * the same error, and all run one bcrypt check so the response time does not tell them
 * apart.
 */
@Slf4j
@Service
public class SignInServiceImpl implements SignInService {

	private final UserDao userDao;

	private final PasswordEncoder passwordEncoder;

	private final AuthSessionService authSessionService;

	private final AuthMapper authMapper;

	private final String unknownUserHash;

	public SignInServiceImpl(UserDao userDao, PasswordEncoder passwordEncoder, AuthSessionService authSessionService,
			AuthMapper authMapper) {
		this.userDao = userDao;
		this.passwordEncoder = passwordEncoder;
		this.authSessionService = authSessionService;
		this.authMapper = authMapper;
		this.unknownUserHash = passwordEncoder.encode("vault-unknown-user");
	}

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto signIn(SignInRequestDto signInRequestDto, HttpServletRequest request,
			HttpServletResponse response) {
		log.info("signIn: execution started");

		String email = signInRequestDto.getEmail().strip().toLowerCase(Locale.ROOT);
		Optional<User> user = userDao.findByEmail(email).filter(User::isClaimed);
		String hash = user.map(User::getPasswordHash).orElse(unknownUserHash);
		boolean matches = passwordEncoder.matches(signInRequestDto.getPassword(), hash);
		if (user.isEmpty() || !matches) {
			throw new UnauthorizedException(AuthMessageConstant.AUTH_ERROR_INVALID_CREDENTIALS);
		}

		authSessionService.startSession(user.get(), request, response);
		SignInResponseDto result = authMapper.userToSignInResponseDto(user.get());

		log.info("signIn: execution ended");
		return new ResponseEntityDto(false, result);
	}

}
