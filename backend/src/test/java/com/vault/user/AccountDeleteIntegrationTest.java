package com.vault.user;

import com.jayway.jsonpath.JsonPath;
import com.vault.common.config.VaultProperties;
import com.vault.support.SignedInMockMvcConfig;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Privacy NFR: a user's data can be deleted on request. Deleting the account removes the
 * user, their projects with everything in them, their comments and replies, and their
 * uploaded files; other users keep theirs. Not transactional on purpose: files are
 * removed only after the delete commits.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AccountDeleteIntegrationTest {

	private static final byte[] PNG_BYTES = { (byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10 };

	private static final String PASSWORD = "correct horse battery";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private UserDao userDao;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private VaultProperties vaultProperties;

	private Long userId;

	private Long otherUserId;

	private Integer otherProjectId;

	@BeforeEach
	void createTwoUsersWithData() throws Exception {
		userId = register("leaving");
		otherUserId = register("staying");

		Integer projectId = createProjectWithEverything(userId, "Leaving");
		createProjectWithEverything(userId, "Also leaving");
		otherProjectId = createProjectWithEverything(otherUserId, "Staying");
		assertThat(projectId).isNotNull();
	}

	@AfterEach
	void removeLeftovers() {
		jdbcTemplate.update("DELETE FROM app_user WHERE id IN (?, ?)", userId, otherUserId);
	}

	@Test
	@DisplayName("DELETE /v1/users/me removes the account, all its rows and files, and ends the session")
	void deletesAccountAndAllData() throws Exception {
		List<Path> files = storedFilesOf(userId);
		List<Path> otherFiles = storedFilesOf(otherUserId);
		assertThat(files).hasSize(2).allMatch(Files::isRegularFile);

		mockMvc.perform(as(userId, deleteMe("{\"password\":\"" + PASSWORD + "\"}")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].message").value("Your account and all its data were deleted."))
			.andExpect(cookie().maxAge("VAULT_SESSION", 0));

		assertThat(rowsOf(userId)).containsExactly(0, 0, 0, 0, 0, 0, 0);
		assertThat(files).noneMatch(Files::exists);
		assertThat(rowsOf(otherUserId)).containsExactly(1, 1, 1, 1, 1, 1, 1);
		assertThat(otherFiles).allMatch(Files::isRegularFile);
		assertThat(count("SELECT count(*) FROM project WHERE id = ?", otherProjectId)).isEqualTo(1);
	}

	@Test
	@DisplayName("After the delete, the signed-in session no longer works and the email cannot sign in")
	void sessionEnds() throws Exception {
		String email = userDao.findById(userId).orElseThrow().getEmail();
		MockHttpSession session = (MockHttpSession) mockMvc
			.perform(post("/v1/auth/sign-in").with(csrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
			.andExpect(status().isOk())
			.andReturn()
			.getRequest()
			.getSession(false);

		mockMvc.perform(delete("/v1/users/me").session(session)

			.with(csrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"password\":\"" + PASSWORD + "\"}")).andExpect(status().isOk());

		mockMvc.perform(get("/v1/users/me").session(session)).andExpect(status().isUnauthorized());
		mockMvc
			.perform(post("/v1/auth/sign-in").with(csrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	@DisplayName("A wrong or missing password deletes nothing")
	void wrongPasswordKeepsEverything() throws Exception {
		mockMvc.perform(as(userId, deleteMe("{\"password\":\"not it\"}")))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("USER_ERROR_WRONG_PASSWORD"));
		mockMvc.perform(as(userId, deleteMe("{}")))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"));

		assertThat(rowsOf(userId)).containsExactly(1, 2, 2, 2, 2, 2, 2);
		assertThat(storedFilesOf(userId)).hasSize(2).allMatch(Files::isRegularFile);
	}

	@Test
	@DisplayName("Signed out, the endpoint refuses")
	void signedOutIsRefused() throws Exception {
		mockMvc
			.perform(delete("/v1/users/me").with(csrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"password\":\"" + PASSWORD + "\"}"))
			.andExpect(status().isUnauthorized());
		assertThat(rowsOf(userId).get(0)).isEqualTo(1);
	}

	/** [user, projects, articles, pieces, links, comments, replies] of a user. */
	private List<Integer> rowsOf(Long id) {
		return List.of(count("SELECT count(*) FROM app_user WHERE id = ?", id),
				count("SELECT count(*) FROM project WHERE owner_id = ?", id),
				count("SELECT count(*) FROM article a JOIN project p ON p.id = a.project_id WHERE p.owner_id = ?", id),
				count("SELECT count(*) FROM inspo_piece i JOIN project p ON p.id = i.project_id WHERE p.owner_id = ?",
						id),
				count("""
						SELECT count(*) FROM inspo_link l JOIN article a ON a.id = l.article_id
						JOIN project p ON p.id = a.project_id WHERE p.owner_id = ?""", id),
				count("SELECT count(*) FROM comment WHERE author_id = ?", id),
				count("SELECT count(*) FROM comment_reply WHERE author_id = ?", id));
	}

	private Integer count(String sql, Object... args) {
		return jdbcTemplate.queryForObject(sql, Integer.class, args);
	}

	private List<Path> storedFilesOf(Long ownerId) {
		Path root = Path.of(vaultProperties.storageLocalDir()).toAbsolutePath().normalize();
		return jdbcTemplate.queryForList("""
				SELECT i.file_key FROM inspo_piece i JOIN project p ON p.id = i.project_id
				WHERE p.owner_id = ? AND i.file_key IS NOT NULL""", String.class, ownerId)
			.stream()
			.map(root::resolve)
			.toList();
	}

	private Long register(String name) {
		String email = name + "-" + UUID.randomUUID() + "@vault.test";
		return userDao.save(User.register(name, email, passwordEncoder.encode(PASSWORD))).getId();
	}

	/** A project with an article, an image piece linked to it, a comment and a reply. */
	private Integer createProjectWithEverything(Long ownerId, String name) throws Exception {
		Integer projectId = id(as(ownerId,
				post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"" + name + "\"}")));
		Integer articleId = id(as(ownerId, post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + projectId + "}")));
		Integer pieceId = id(as(ownerId,
				multipart("/v1/inspo/pieces").file(new MockMultipartFile("file", "mood.png", "image/png", PNG_BYTES))
					.param("projectId", projectId.toString())
					.param("type", "IMAGE")
					.param("title", "Mood")));
		mockMvc
			.perform(as(ownerId,
					post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
						.content("{\"articleId\":" + articleId + ",\"pieceId\":" + pieceId + "}")))
			.andExpect(status().isCreated());
		Integer commentId = id(as(ownerId, post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
			.content("{\"pieceId\":" + pieceId + ",\"body\":\"Mine\"}")));
		mockMvc
			.perform(as(ownerId,
					post("/v1/comments/" + commentId + "/replies").contentType(MediaType.APPLICATION_JSON)
						.content("{\"body\":\"A reply\"}")))
			.andExpect(status().isCreated());
		return projectId;
	}

	private MockHttpServletRequestBuilder deleteMe(String body) {
		return delete("/v1/users/me").contentType(MediaType.APPLICATION_JSON).content(body);
	}

	private RequestBuilder as(Long id, AbstractMockHttpServletRequestBuilder<?> request) {
		return request.with(authentication(SignedInMockMvcConfig.signedInAs(id))).with(csrf());
	}

	private Integer id(RequestBuilder request) throws Exception {
		return JsonPath.read(mockMvc.perform(request).andReturn().getResponse().getContentAsString(),
				"$.results[0].id");
	}

}
