package com.vault.auth.service.impl;

import com.vault.auth.constant.AuthMessageConstant;
import com.vault.auth.mapper.AuthMapper;
import com.vault.auth.payload.request.SignUpRequestDto;
import com.vault.auth.payload.response.SignUpResponseDto;
import com.vault.auth.service.AuthSessionService;
import com.vault.auth.service.SignUpService;
import com.vault.common.config.VaultProperties;
import com.vault.common.exception.ModuleException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

/**
 * Beta sign-up: only allow-listed emails. An existing row without a password (the seeded
 * owner) is claimed so its projects stay with it; a row with a password is taken.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SignUpServiceImpl implements SignUpService {

	private final UserDao userDao;

	private final VaultProperties vaultProperties;

	private final PasswordEncoder passwordEncoder;

	private final AuthSessionService authSessionService;

	private final AuthMapper authMapper;

	@Override
	@Transactional
	public ResponseEntityDto signUp(SignUpRequestDto signUpRequestDto, HttpServletRequest request,
			HttpServletResponse response) {
		log.info("signUp: execution started");

		String email = signUpRequestDto.getEmail().strip().toLowerCase(Locale.ROOT);
		boolean invited = vaultProperties.betaAllowedEmails()
			.stream()
			.anyMatch(allowed -> allowed.strip().equalsIgnoreCase(email));
		if (!invited) {
			throw new ModuleException(AuthMessageConstant.AUTH_ERROR_EMAIL_NOT_INVITED);
		}

		String passwordHash = passwordEncoder.encode(signUpRequestDto.getPassword());
		Optional<User> existing = userDao.findByEmail(email);
		if (existing.isPresent() && existing.get().isClaimed()) {
			throw new ModuleException(AuthMessageConstant.AUTH_ERROR_EMAIL_TAKEN);
		}
		User user = existing.orElseGet(() -> User.register(signUpRequestDto.getName(), email, passwordHash));
		if (!user.isClaimed()) {
			user.claim(signUpRequestDto.getName(), passwordHash);
		}
		User saved = userDao.save(user);
		authSessionService.startSession(saved, request, response);
		SignUpResponseDto result = authMapper.userToSignUpResponseDto(saved);

		log.info("signUp: execution ended");
		return new ResponseEntityDto(false, result);
	}

}
