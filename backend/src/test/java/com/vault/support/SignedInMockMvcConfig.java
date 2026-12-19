package com.vault.support;

import com.vault.user.repository.UserDao;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.util.List;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@TestConfiguration
public class SignedInMockMvcConfig {

	public static final String SEEDED_USER_EMAIL = "me@vault.local";

	/** The authentication the app stores in the session after sign-in: the user id. */
	public static Authentication signedInAs(Long userId) {
		return UsernamePasswordAuthenticationToken.authenticated(userId, null, List.of());
	}

	@Bean
	public MockMvcBuilderCustomizer signedInByDefault(UserDao userDao) {
		return builder -> {
			Long seededUserId = userDao.findByEmail(SEEDED_USER_EMAIL).orElseThrow().getId();
			builder.defaultRequest(get("/").with(authentication(signedInAs(seededUserId))).with(csrf()));
		};
	}

}
