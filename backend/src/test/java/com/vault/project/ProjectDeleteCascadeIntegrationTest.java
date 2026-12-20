package com.vault.project;

import com.jayway.jsonpath.JsonPath;
import com.vault.common.config.VaultProperties;
import com.vault.project.service.DeleteProjectService;
import com.vault.support.SignedInMockMvcConfig;
import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Deleting a project removes everything in it: articles, Inspo pieces (hidden ones too),
 * links, comments, replies and uploaded files. Not transactional on purpose: files are
 * removed only after the delete commits, so the test has to commit for real.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(SignedInMockMvcConfig.class)
class ProjectDeleteCascadeIntegrationTest {

	private static final byte[] PNG_BYTES = { (byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10 };

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private VaultProperties vaultProperties;

	@Autowired
	private DeleteProjectService deleteProjectService;

	@Autowired
	private TransactionTemplate transactionTemplate;

	@Autowired
	private UserDao userDao;

	/** Projects to remove after each test, in case an assertion stops it early. */
	private final List<Integer> createdProjectIds = new ArrayList<>();

	private Integer projectId;

	private Integer articleId;

	private Integer imagePieceId;

	@BeforeEach
	void createFullProject() throws Exception {
		projectId = createProject("Doomed");
		articleId = createArticle(projectId);
		Integer hiddenArticleId = createArticle(projectId);
		mockMvc.perform(delete("/v1/articles/" + hiddenArticleId)).andExpect(status().isOk());

		imagePieceId = createPiece(imageRequest(projectId, "Moodboard"));
		Integer hiddenImageId = createPiece(imageRequest(projectId, "Old moodboard"));
		mockMvc.perform(delete("/v1/inspo/pieces/" + hiddenImageId)).andExpect(status().isOk());
		mockMvc
			.perform(post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
				.content("{\"articleId\":" + articleId + ",\"pieceId\":" + imagePieceId + "}"))
			.andExpect(status().isCreated());

		Integer articleComment = createComment(
				"{\"articleId\":" + articleId + ",\"quote\":\"q\",\"body\":\"On text\"}");
		createReply(articleComment);
		Integer pieceComment = createComment("{\"pieceId\":" + imagePieceId + ",\"body\":\"On the piece\"}");
		createReply(pieceComment);
		mockMvc.perform(patch("/v1/comments/" + pieceComment + "/resolve")).andExpect(status().isOk());
	}

	@AfterEach
	void removeLeftovers() {
		createdProjectIds.forEach((id) -> jdbcTemplate.update("DELETE FROM project WHERE id = ?", id));
		SecurityContextHolder.clearContext();
	}

	@Test
	@DisplayName("DELETE /v1/projects/{id} removes its rows and uploaded files; other projects keep theirs")
	void deleteRemovesEverythingInTheProject() throws Exception {
		Integer keptProjectId = createProject("Kept");
		Integer keptArticleId = createArticle(keptProjectId);
		Integer keptPieceId = createPiece(imageRequest(keptProjectId, "Kept image"));
		createComment("{\"articleId\":" + keptArticleId + ",\"quote\":\"q\",\"body\":\"Stays\"}");
		List<Path> doomedFiles = storedFilesOf(projectId);
		List<Path> keptFiles = storedFilesOf(keptProjectId);
		assertThat(doomedFiles).hasSize(2).allMatch(Files::isRegularFile);

		mockMvc.perform(delete("/v1/projects/" + projectId)).andExpect(status().isOk());

		assertThat(countRowsOf(projectId)).containsExactly(0, 0, 0, 0, 0, 0, 0);
		assertThat(doomedFiles).noneMatch(Files::exists);

		assertThat(countRowsOf(keptProjectId)).containsExactly(1, 1, 1, 0, 1, 0, 0);
		assertThat(keptFiles).allMatch(Files::isRegularFile);
		mockMvc.perform(get("/v1/inspo/pieces/" + keptPieceId + "/image")).andExpect(status().isOk());
	}

	@Test
	@DisplayName("A delete that rolls back keeps the rows and the uploaded files")
	void rolledBackDeleteKeepsFiles() {
		List<Path> files = storedFilesOf(projectId);
		Long userId = userDao.findByEmail(SignedInMockMvcConfig.SEEDED_USER_EMAIL).orElseThrow().getId();
		SecurityContextHolder.getContext().setAuthentication(SignedInMockMvcConfig.signedInAs(userId));

		transactionTemplate.executeWithoutResult((status) -> {
			deleteProjectService.deleteProject(projectId.longValue());
			status.setRollbackOnly();
		});

		assertThat(countRowsOf(projectId)).containsExactly(1, 2, 2, 1, 2, 2, 0);
		assertThat(files).hasSize(2).allMatch(Files::isRegularFile);
	}

	/**
	 * Rows that belong to a project: [project, articles, pieces, links, comments,
	 * replies, replies on other projects' comments (always 0)].
	 */
	private List<Integer> countRowsOf(Integer id) {
		return List.of(count("SELECT count(*) FROM project WHERE id = ?", id),
				count("SELECT count(*) FROM article WHERE project_id = ?", id),
				count("SELECT count(*) FROM inspo_piece WHERE project_id = ?", id),
				count("SELECT count(*) FROM inspo_link l JOIN article a ON a.id = l.article_id WHERE a.project_id = ?",
						id),
				count("""
						SELECT count(*) FROM comment c
						LEFT JOIN article a ON a.id = c.article_id
						LEFT JOIN inspo_piece p ON p.id = c.piece_id
						WHERE a.project_id = ? OR p.project_id = ?""", id, id), count("""
						SELECT count(*) FROM comment_reply r
						JOIN comment c ON c.id = r.comment_id
						LEFT JOIN article a ON a.id = c.article_id
						LEFT JOIN inspo_piece p ON p.id = c.piece_id
						WHERE a.project_id = ? OR p.project_id = ?""", id, id),
				count("SELECT count(*) FROM comment_reply r LEFT JOIN comment c ON c.id = r.comment_id WHERE c.id IS NULL"));
	}

	private Integer count(String sql, Object... args) {
		return jdbcTemplate.queryForObject(sql, Integer.class, args);
	}

	private List<Path> storedFilesOf(Integer id) {
		Path root = Path.of(vaultProperties.storageLocalDir()).toAbsolutePath().normalize();
		return jdbcTemplate
			.queryForList("SELECT file_key FROM inspo_piece WHERE project_id = ? AND file_key IS NOT NULL",
					String.class, id)
			.stream()
			.map(root::resolve)
			.toList();
	}

	private Integer createProject(String name) throws Exception {
		Integer id = read(mockMvc
			.perform(
					post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"" + name + "\"}"))
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString());
		createdProjectIds.add(id);
		return id;
	}

	private Integer createArticle(Integer inProjectId) throws Exception {
		return read(mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + inProjectId + "}"))
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString());
	}

	private MockMultipartHttpServletRequestBuilder imageRequest(Integer inProjectId, String title) {
		return multipart("/v1/inspo/pieces").file(new MockMultipartFile("file", "mood.png", "image/png", PNG_BYTES))
			.param("projectId", inProjectId.toString())
			.param("type", "IMAGE")
			.param("title", title);
	}

	private Integer createPiece(MockMultipartHttpServletRequestBuilder request) throws Exception {
		return read(mockMvc.perform(request)
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString());
	}

	private Integer createComment(String body) throws Exception {
		return read(mockMvc.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON).content(body))
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString());
	}

	private void createReply(Integer commentId) throws Exception {
		mockMvc
			.perform(post("/v1/comments/" + commentId + "/replies").contentType(MediaType.APPLICATION_JSON)
				.content("{\"body\":\"A reply\"}"))
			.andExpect(status().isCreated());
	}

	private Integer read(String json) {
		return JsonPath.read(json, "$.results[0].id");
	}

}
