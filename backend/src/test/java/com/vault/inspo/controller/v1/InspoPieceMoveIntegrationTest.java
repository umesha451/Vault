package com.vault.inspo.controller.v1;

import com.jayway.jsonpath.JsonPath;
import com.vault.support.VaultIntegrationTest;
import com.vault.user.model.User;
import com.vault.user.repository.UserDao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static com.vault.support.SignedInMockMvcConfig.signedInAs;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** FR-22: move a piece to another project; comments follow, old graph links go. */
@VaultIntegrationTest
@DisplayName("Inspo Piece Move Integration Tests")
class InspoPieceMoveIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserDao userDao;

	private Integer fromProjectId;

	private Integer toProjectId;

	private Integer fromArticleId;

	private Integer toArticleId;

	private Integer pieceId;

	private Integer commentId;

	@BeforeEach
	void createPieceLinkedInOneProject() throws Exception {
		fromProjectId = id(mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Essays\"}")));
		toProjectId = id(mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Book\"}")));
		fromArticleId = id(mockMvc.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + fromProjectId + ",\"title\":\"Slow web\"}")));
		toArticleId = id(mockMvc.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + toProjectId + ",\"title\":\"Chapter one\"}")));
		pieceId = id(mockMvc.perform(multipart("/v1/inspo/pieces").param("projectId", fromProjectId.toString())
			.param("type", "ARTICLE")
			.param("title", "Calm technology")
			.param("excerpt", "Technology should require the smallest amount of attention.")));
		mockMvc
			.perform(post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
				.content("{\"articleId\":" + fromArticleId + ",\"pieceId\":" + pieceId + "}"))
			.andExpect(status().isCreated());
		commentId = id(mockMvc.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
			.content("{\"pieceId\":" + pieceId + ",\"body\":\"Use in chapter one\"}")));
	}

	@Test
	@DisplayName("PATCH moves the piece; it leaves the old graph, joins the new one unlinked, comments follow")
	void movesPiece() throws Exception {
		move(pieceId, toProjectId).andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].id").value(pieceId))
			.andExpect(jsonPath("$.results[0].projectId").value(toProjectId));

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId))
			.andExpect(jsonPath("$.results[0].projectId").value(toProjectId));
		mockMvc.perform(graph(fromProjectId, fromArticleId)).andExpect(jsonPath("$.results[0].nodes", hasSize(0)));
		mockMvc.perform(graph(toProjectId, toArticleId))
			.andExpect(jsonPath("$.results[0].nodes", hasSize(1)))
			.andExpect(jsonPath("$.results[0].nodes[0].id").value(pieceId))
			.andExpect(jsonPath("$.results[0].nodes[0].isLinked").value(false));

		mockMvc.perform(get("/v1/comments").param("projectId", fromProjectId.toString()))
			.andExpect(jsonPath("$.results[0].comments", hasSize(0)));
		mockMvc.perform(get("/v1/comments").param("projectId", toProjectId.toString()))
			.andExpect(jsonPath("$.results[0].comments", hasSize(1)))
			.andExpect(jsonPath("$.results[0].comments[0].id").value(commentId));
		mockMvc.perform(get("/v1/comments/" + commentId)).andExpect(status().isOk());
	}

	@Test
	@DisplayName("Moving to the project it is already in keeps its links")
	void sameProjectKeepsLinks() throws Exception {
		move(pieceId, fromProjectId).andExpect(status().isOk());

		mockMvc.perform(graph(fromProjectId, fromArticleId))
			.andExpect(jsonPath("$.results[0].nodes[0].isLinked").value(true));
	}

	@Test
	@DisplayName("Only to a project the user owns: another user's project gives 404 and nothing moves")
	void onlyToOwnProject() throws Exception {
		Long otherUserId = userDao.save(User.register("Bee", "bee@vault.local", "not-a-real-hash")).getId();
		Integer otherProjectId = id(mockMvc.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON)
			.content("{\"name\":\"Bee's\"}")
			.with(authentication(signedInAs(otherUserId)))));

		move(pieceId, otherProjectId).andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("PROJECT_ERROR_PROJECT_NOT_FOUND"));
		mockMvc
			.perform(patch("/v1/inspo/pieces/" + pieceId).contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + otherProjectId + "}")
				.with(authentication(signedInAs(otherUserId))))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_PIECE_NOT_FOUND"));

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId))
			.andExpect(jsonPath("$.results[0].projectId").value(fromProjectId));
		mockMvc.perform(graph(fromProjectId, fromArticleId))
			.andExpect(jsonPath("$.results[0].nodes[0].isLinked").value(true));
	}

	@Test
	@DisplayName("A move without a project is a validation error")
	void projectIsRequired() throws Exception {
		mockMvc.perform(patch("/v1/inspo/pieces/" + pieceId).contentType(MediaType.APPLICATION_JSON).content("{}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"));
	}

	private ResultActions move(Integer id, Integer projectId) throws Exception {
		return mockMvc.perform(patch("/v1/inspo/pieces/" + id).contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + projectId + "}"));
	}

	private org.springframework.test.web.servlet.RequestBuilder graph(Integer projectId, Integer articleId) {
		return get("/v1/inspo/graph").param("projectId", projectId.toString()).param("articleId", articleId.toString());
	}

	private Integer id(ResultActions result) throws Exception {
		return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.results[0].id");
	}

}
