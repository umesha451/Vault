package com.vault.auth.controller.v1;

import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * FR-18 sign-up, sign-in and sign-out through the real security filter chain (no
 * signed-in default, unlike {@code @VaultIntegrationTest}).
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("Auth Controller Integration Tests")
class AuthControllerIntegrationTest {

	private static final String PASSWORD = "correct horse";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserDao userDao;

	@Test
	@DisplayName("POST /v1/auth/sign-up creates an allow-listed account, signs in and never returns the password")
	void signUpCreatesAccountAndSession() throws Exception {
		MockHttpSession session = session(signUp("Nia", "New@Vault.Local", PASSWORD).andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].email").value("new@vault.local"))
			.andExpect(jsonPath("$.results[0].name").value("Nia"))
			.andExpect(jsonPath("$.results[0].password").doesNotExist())
			.andExpect(jsonPath("$.results[0].passwordHash").doesNotExist()));

		mockMvc.perform(get("/v1/users/me").session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].email").value("new@vault.local"));
	}

	@Test
	@DisplayName("Passwords are stored as bcrypt hashes")
	void passwordIsHashed() throws Exception {
		signUp("Nia", "new@vault.local", PASSWORD).andExpect(status().isCreated());

		String hash = userDao.findByEmail("new@vault.local").orElseThrow().getPasswordHash();
		assertThat(hash).startsWith("$2").doesNotContain(PASSWORD);
	}

	@Test
	@DisplayName("POST /v1/auth/sign-up refuses an email that is not on the allow-list")
	void signUpRefusesUninvitedEmail() throws Exception {
		signUp("Eve", "eve@example.com", PASSWORD).andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("AUTH_ERROR_EMAIL_NOT_INVITED"));
	}

	@Test
	@DisplayName("POST /v1/auth/sign-up refuses a short password")
	void signUpRefusesShortPassword() throws Exception {
		signUp("Nia", "new@vault.local", "short").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"));
	}

	@Test
	@DisplayName("Signing up with the seeded email claims that user and keeps its id; a second sign-up is refused")
	void signUpClaimsSeededUserOnce() throws Exception {
		Long seededId = userDao.findByEmail("me@vault.local").orElseThrow().getId();

		signUp("Umesha", "me@vault.local", PASSWORD).andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].id").value(seededId))
			.andExpect(jsonPath("$.results[0].name").value("Umesha"));

		signUp("Someone", "me@vault.local", "another password").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("AUTH_ERROR_EMAIL_TAKEN"));
	}

	@Test
	@DisplayName("POST /v1/auth/sign-in with the right password starts a session")
	void signInStartsSession() throws Exception {
		signUp("Nia", "new@vault.local", PASSWORD).andExpect(status().isCreated());

		MockHttpSession session = session(signIn(" NEW@vault.local", PASSWORD).andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].email").value("new@vault.local")));

		mockMvc.perform(get("/v1/users/me").session(session)).andExpect(status().isOk());
	}

	@Test
	@DisplayName("Wrong password, unknown email and an account without a password give the same 401")
	void signInFailuresAreGeneric() throws Exception {
		signUp("Nia", "new@vault.local", PASSWORD).andExpect(status().isCreated());
		userDao.save(User.register("Unclaimed", "second@vault.local", null));

		for (String[] credentials : new String[][] { { "new@vault.local", "wrong password" },
				{ "nobody@vault.local", PASSWORD }, { "second@vault.local", PASSWORD } }) {
			signIn(credentials[0], credentials[1]).andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.results[0].messageKey").value("AUTH_ERROR_INVALID_CREDENTIALS"));
		}
	}

	@Test
	@DisplayName("API calls without a session get 401 AUTH_ERROR_UNAUTHENTICATED")
	void anonymousCallsAreRefused() throws Exception {
		for (String url : new String[] { "/v1/users/me", "/v1/projects", "/v1/articles/1", "/v1/comments/1",
				"/v1/inspo/pieces/1/image" }) {
			mockMvc.perform(get(url))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.results[0].messageKey").value("AUTH_ERROR_UNAUTHENTICATED"));
		}
		mockMvc.perform(post("/v1/projects").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{}"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	@DisplayName("State-changing calls without a CSRF token get 403 AUTH_ERROR_FORBIDDEN")
	void missingCsrfTokenIsRefused() throws Exception {
		mockMvc
			.perform(post("/v1/auth/sign-in").contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"new@vault.local\",\"password\":\"" + PASSWORD + "\"}"))
			.andExpect(status().isForbidden())
			.andExpect(jsonPath("$.results[0].messageKey").value("AUTH_ERROR_FORBIDDEN"));
	}

	@Test
	@DisplayName("POST /v1/auth/sign-out ends the session")
	void signOutEndsSession() throws Exception {
		MockHttpSession session = session(signUp("Nia", "new@vault.local", PASSWORD));

		mockMvc.perform(post("/v1/auth/sign-out").session(session).with(csrf())).andExpect(status().isOk());

		mockMvc.perform(get("/v1/users/me").session(session)).andExpect(status().isUnauthorized());
	}

	private ResultActions signUp(String name, String email, String password) throws Exception {
		return mockMvc.perform(post("/v1/auth/sign-up").with(csrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"name\":\"" + name + "\",\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"));
	}

	private ResultActions signIn(String email, String password) throws Exception {
		return mockMvc.perform(post("/v1/auth/sign-in").with(csrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"));
	}

	private MockHttpSession session(ResultActions result) {
		return (MockHttpSession) result.andReturn().getRequest().getSession(false);
	}

}
