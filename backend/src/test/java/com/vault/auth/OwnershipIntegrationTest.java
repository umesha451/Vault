package com.vault.auth;

import com.jayway.jsonpath.JsonPath;
import com.vault.support.VaultIntegrationTest;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;

import static com.vault.support.SignedInMockMvcConfig.signedInAs;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * FR-18: each user sees and changes only their own data. The seeded user (A) creates one
 * of everything; a second user (B) is refused on every endpoint and A's data is
 * unchanged.
 */
@VaultIntegrationTest
@DisplayName("Ownership Integration Tests")
class OwnershipIntegrationTest {

	private static final byte[] PNG_BYTES = { (byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10 };

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserDao userDao;

	private Long otherUserId;

	private Integer projectId;

	private Integer articleId;

	private Integer pieceId;

	private Integer commentId;

	@BeforeEach
	void createDataAsSeededUser() throws Exception {
		otherUserId = userDao.save(User.register("Bee", "bee@vault.local", "not-a-real-hash")).getId();

		projectId = id(mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Private\"}")));
		articleId = id(mockMvc.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + projectId + ",\"title\":\"Secret draft\"}")));
		pieceId = id(mockMvc
			.perform(multipart("/v1/inspo/pieces").file(new MockMultipartFile("file", "a.png", "image/png", PNG_BYTES))
				.param("projectId", projectId.toString())
				.param("type", "IMAGE")
				.param("title", "Mood")));
		commentId = id(mockMvc.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
			.content("{\"articleId\":" + articleId + ",\"quote\":\"draft\",\"body\":\"Note\"}")));
	}

	@Test
	@DisplayName("Another user sees none of the projects")
	void otherUserSeesNoProjects() throws Exception {
		asOther(get("/v1/projects")).andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].projects", hasSize(0)));
	}

	@Test
	@DisplayName("Another user cannot rename or delete a project, or add an article to it")
	void otherUserCannotTouchProject() throws Exception {
		asOther(patch("/v1/projects/" + projectId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"name\":\"Mine now\"}")).andExpect(status().isNotFound());
		asOther(delete("/v1/projects/" + projectId)).andExpect(status().isNotFound());
		asOther(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + projectId + "}")).andExpect(status().isNotFound());

		mockMvc.perform(get("/v1/projects"))
			.andExpect(jsonPath("$.results[0].projects[0].name").value("Private"))
			.andExpect(jsonPath("$.results[0].projects[0].articles", hasSize(1)));
	}

	@Test
	@DisplayName("Another user cannot read, change or delete an article")
	void otherUserCannotTouchArticle() throws Exception {
		asOther(get("/v1/articles/" + articleId)).andExpect(status().isNotFound());
		asOther(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"title\":\"Defaced\"}")).andExpect(status().isNotFound());
		asOther(delete("/v1/articles/" + articleId)).andExpect(status().isNotFound());

		mockMvc.perform(get("/v1/articles/" + articleId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value("Secret draft"));
	}

	@Test
	@DisplayName("Another user sees an empty graph and cannot read, download, delete, add or link Inspo")
	void otherUserCannotTouchInspo() throws Exception {
		asOther(get("/v1/inspo/pieces/" + pieceId)).andExpect(status().isNotFound());
		asOther(get("/v1/inspo/pieces/" + pieceId + "/image")).andExpect(status().isNotFound());
		asOther(delete("/v1/inspo/pieces/" + pieceId)).andExpect(status().isNotFound());
		asOther(get("/v1/inspo/graph").param("projectId", projectId.toString())
			.param("articleId", articleId.toString())).andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].nodes", hasSize(0)));
		asOther(multipart("/v1/inspo/pieces").param("projectId", projectId.toString())
			.param("type", "LINK")
			.param("title", "Spam")
			.param("sourceUrl", "https://example.com")).andExpect(status().isNotFound());
		asOther(post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
			.content("{\"articleId\":" + articleId + ",\"pieceId\":" + pieceId + "}")).andExpect(status().isNotFound());

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId)).andExpect(status().isOk());
	}

	@Test
	@DisplayName("Another user lists no comments and cannot read, reply to, resolve, reopen or add comments")
	void otherUserCannotTouchComments() throws Exception {
		asOther(get("/v1/comments").param("projectId", projectId.toString())).andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].comments", hasSize(0)));
		asOther(get("/v1/comments/" + commentId)).andExpect(status().isNotFound());
		asOther(post("/v1/comments/" + commentId + "/replies").contentType(MediaType.APPLICATION_JSON)
			.content("{\"body\":\"Hi\"}")).andExpect(status().isNotFound());
		asOther(patch("/v1/comments/" + commentId + "/resolve")).andExpect(status().isNotFound());
		asOther(patch("/v1/comments/" + commentId + "/reopen")).andExpect(status().isNotFound());
		asOther(post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
			.content("{\"articleId\":" + articleId + ",\"quote\":\"x\",\"body\":\"Hi\"}"))
			.andExpect(status().isNotFound());
		asOther(post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
			.content("{\"pieceId\":" + pieceId + ",\"body\":\"Hi\"}")).andExpect(status().isNotFound());

		mockMvc.perform(get("/v1/comments/" + commentId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].replies", hasSize(0)));
	}

	private ResultActions asOther(AbstractMockHttpServletRequestBuilder<?> request) throws Exception {
		return mockMvc.perform(request.with(authentication(signedInAs(otherUserId))));
	}

	private Integer id(ResultActions created) throws Exception {
		return JsonPath.read(created.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(),
				"$.results[0].id");
	}

}
