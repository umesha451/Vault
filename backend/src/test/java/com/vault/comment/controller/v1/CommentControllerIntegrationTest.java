package com.vault.comment.controller.v1;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("Comment Controller Integration Tests")
class CommentControllerIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	private Integer projectId;

	private Integer articleId;

	@BeforeEach
	void createProjectAndArticle() throws Exception {
		projectId = read(mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Essays\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString());
		articleId = read(mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + ",\"title\":\"Slow web\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString());
	}

	@Test
	@DisplayName("A thread on an article: create, reply, list, resolve, reopen")
	void articleThreadLifecycle() throws Exception {
		Integer commentId = createComment("{\"articleId\":" + articleId
				+ ",\"quote\":\"the room where nothing is for sale\",\"body\":\"Check the quote\"}");

		mockMvc
			.perform(post("/v1/comments/" + commentId + "/replies").contentType(MediaType.APPLICATION_JSON)
				.content("{\"body\":\"Wording is right\"}"))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].commentId").value(commentId))
			.andExpect(jsonPath("$.results[0].id").isNumber());

		mockMvc.perform(get("/v1/comments").param("projectId", projectId.toString()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].comments", hasSize(1)))
			.andExpect(jsonPath("$.results[0].comments[0].target").value("ARTICLE"))
			.andExpect(jsonPath("$.results[0].comments[0].articleId").value(articleId))
			.andExpect(jsonPath("$.results[0].comments[0].targetTitle").value("Slow web"))
			.andExpect(jsonPath("$.results[0].comments[0].replyCount").value(1));

		mockMvc.perform(get("/v1/comments/" + commentId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].quote").value("the room where nothing is for sale"))
			.andExpect(jsonPath("$.results[0].replies", hasSize(1)))
			.andExpect(jsonPath("$.results[0].replies[0].body").value("Wording is right"));

		mockMvc.perform(patch("/v1/comments/" + commentId + "/resolve"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].resolved").value(true));
		mockMvc.perform(get("/v1/comments").param("projectId", projectId.toString()))
			.andExpect(jsonPath("$.results[0].comments", hasSize(0)));

		mockMvc.perform(patch("/v1/comments/" + commentId + "/reopen"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].resolved").value(false));
		mockMvc.perform(get("/v1/comments").param("projectId", projectId.toString()))
			.andExpect(jsonPath("$.results[0].comments", hasSize(1)));
	}

	@Test
	@DisplayName("A comment on an Inspo piece lists with the piece title")
	void pieceComment() throws Exception {
		Integer pieceId = read(mockMvc
			.perform(multipart("/v1/inspo/pieces").param("projectId", projectId.toString())
				.param("type", "LINK")
				.param("title", "Manifesto")
				.param("sourceUrl", "https://example.com"))
			.andReturn()
			.getResponse()
			.getContentAsString());

		createComment("{\"pieceId\":" + pieceId + ",\"body\":\"Use this in the intro\"}");

		mockMvc.perform(get("/v1/comments").param("projectId", projectId.toString()))
			.andExpect(jsonPath("$.results[0].comments[0].target").value("PIECE"))
			.andExpect(jsonPath("$.results[0].comments[0].pieceId").value(pieceId))
			.andExpect(jsonPath("$.results[0].comments[0].targetTitle").value("Manifesto"))
			.andExpect(jsonPath("$.results[0].comments[0].replyCount").value(0));
	}

	@Test
	@DisplayName("Needs exactly one target, and a quote for article comments")
	void validatesTarget() throws Exception {
		mockMvc.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON).content("{\"body\":\"Hi\"}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMENT_ERROR_TARGET_REQUIRED"));

		mockMvc
			.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON)
				.content("{\"articleId\":" + articleId + ",\"body\":\"Hi\"}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMENT_ERROR_QUOTE_REQUIRED"));
	}

	@Test
	@DisplayName("Comments on a deleted article disappear and cannot be opened")
	void deletedTargetHidesComments() throws Exception {
		Integer commentId = createComment("{\"articleId\":" + articleId + ",\"quote\":\"passage\",\"body\":\"Note\"}");

		mockMvc.perform(delete("/v1/articles/" + articleId)).andExpect(status().isOk());

		mockMvc.perform(get("/v1/comments").param("projectId", projectId.toString()))
			.andExpect(jsonPath("$.results[0].comments", hasSize(0)));
		mockMvc.perform(get("/v1/comments/" + commentId))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMENT_ERROR_COMMENT_NOT_FOUND"));
	}

	private Integer createComment(String body) throws Exception {
		return read(mockMvc.perform(post("/v1/comments").contentType(MediaType.APPLICATION_JSON).content(body))
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString());
	}

	private Integer read(String response) {
		return JsonPath.read(response, "$.results[0].id");
	}

}
