package com.vault.auth;

import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * FR-18 over real HTTP (embedded server), which MockMvc cannot show: the cookies the
 * browser receives, their attributes, and the CSRF round trip the frontend performs.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@DisplayName("Auth session over HTTP")
class AuthSessionHttpTest {

	private static final String EMAIL = "e2e@vault.local";

	private final HttpClient client = HttpClient.newHttpClient();

	@LocalServerPort
	private int port;

	@Autowired
	private UserDao userDao;

	@AfterEach
	void deleteUser() {
		userDao.findByEmail(EMAIL).ifPresent(userDao::delete);
	}

	@Test
	@DisplayName("CSRF cookie, HttpOnly SameSite session cookie, session use and sign-out")
	void fullSessionRoundTrip() throws Exception {
		HttpResponse<String> anonymous = send(get("/v1/users/me").build());
		assertThat(anonymous.statusCode()).isEqualTo(401);
		String xsrfCookie = cookie(anonymous, "XSRF-TOKEN");
		assertThat(xsrfCookie).doesNotContainIgnoringCase("HttpOnly");
		String xsrf = value(xsrfCookie);

		String signUpBody = "{\"name\":\"E2E\",\"email\":\"" + EMAIL + "\",\"password\":\"long enough\"}";
		HttpResponse<String> withoutToken = send(post("/v1/auth/sign-up", signUpBody, "XSRF-TOKEN=" + xsrf).build());
		assertThat(withoutToken.statusCode()).isEqualTo(403);

		HttpResponse<String> signedUp = send(
				post("/v1/auth/sign-up", signUpBody, "XSRF-TOKEN=" + xsrf).header("X-XSRF-TOKEN", xsrf).build());
		assertThat(signedUp.statusCode()).isEqualTo(201);
		String sessionCookie = cookie(signedUp, "VAULT_SESSION");
		assertThat(sessionCookie).containsIgnoringCase("HttpOnly").containsIgnoringCase("SameSite=Lax");
		String cookies = "VAULT_SESSION=" + value(sessionCookie) + "; XSRF-TOKEN=" + xsrf;

		HttpResponse<String> me = send(get("/v1/users/me").header("Cookie", cookies).build());
		assertThat(me.statusCode()).isEqualTo(200);
		assertThat(me.body()).contains(EMAIL).doesNotContain("password");

		HttpResponse<String> signedOut = send(
				post("/v1/auth/sign-out", "", cookies).header("X-XSRF-TOKEN", xsrf).build());
		assertThat(signedOut.statusCode()).isEqualTo(200);

		assertThat(send(get("/v1/users/me").header("Cookie", cookies).build()).statusCode()).isEqualTo(401);
	}

	private HttpRequest.Builder get(String path) {
		return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET();
	}

	private HttpRequest.Builder post(String path, String json, String cookies) {
		return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
			.header("Content-Type", "application/json")
			.header("Cookie", cookies)
			.POST(HttpRequest.BodyPublishers.ofString(json));
	}

	private HttpResponse<String> send(HttpRequest request) throws Exception {
		return client.send(request, HttpResponse.BodyHandlers.ofString());
	}

	private String cookie(HttpResponse<String> response, String name) {
		List<String> setCookies = response.headers().allValues("Set-Cookie");
		return setCookies.stream()
			.filter(header -> header.startsWith(name + "="))
			.findFirst()
			.orElseThrow(() -> new AssertionError("No " + name + " cookie in " + setCookies));
	}

	private String value(String setCookie) {
		return setCookie.substring(setCookie.indexOf('=') + 1, setCookie.indexOf(';'));
	}

}
