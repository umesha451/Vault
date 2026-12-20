package com.vault.article.controller.v1;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import com.vault.support.VaultIntegrationTest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@VaultIntegrationTest
@DisplayName("Article Controller Integration Tests")
class ArticleControllerIntegrationTest {

	private static final String CONTENT = "{\"type\":\"doc\",\"content\":[{\"type\":\"paragraph\","
			+ "\"content\":[{\"type\":\"text\",\"text\":\"Hello\"}]}]}";

	@Autowired
	private MockMvc mockMvc;

	private Integer projectId;

	@BeforeEach
	void createProject() throws Exception {
		String created = mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Essays\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		projectId = JsonPath.read(created, "$.results[0].id");
	}

	@Test
	@DisplayName("POST then PATCH then GET round-trips the title and TipTap content")
	void createUpdateAndGetArticle() throws Exception {
		String created = mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + "}"))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].title").value(""))
			.andExpect(jsonPath("$.results[0].projectId").value(projectId))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer articleId = JsonPath.read(created, "$.results[0].id");

		mockMvc
			.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"The case for a slower web\",\"contentJson\":" + CONTENT + "}"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value("The case for a slower web"))
			.andExpect(jsonPath("$.results[0].updatedAt").exists());

		mockMvc.perform(get("/v1/articles/" + articleId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value("The case for a slower web"))
			.andExpect(jsonPath("$.results[0].contentJson.type").value("doc"))
			.andExpect(jsonPath("$.results[0].contentJson.content[0].content[0].text").value("Hello"));
	}

	@Test
	@DisplayName("PATCH with only a title leaves the content unchanged")
	void patchTitleKeepsContent() throws Exception {
		String created = mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + "}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer articleId = JsonPath.read(created, "$.results[0].id");

		mockMvc.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"contentJson\":" + CONTENT + "}"));
		mockMvc.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"title\":\"Renamed\"}"));

		mockMvc.perform(get("/v1/articles/" + articleId))
			.andExpect(jsonPath("$.results[0].title").value("Renamed"))
			.andExpect(jsonPath("$.results[0].contentJson.type").value("doc"));
	}

	@Test
	@DisplayName("FR-19: a new article is serif; PATCH font switches it and keeps title and content")
	void fontIsSavedPerArticle() throws Exception {
		String created = mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + ",\"title\":\"Draft\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer articleId = JsonPath.read(created, "$.results[0].id");
		mockMvc.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"contentJson\":" + CONTENT + "}"));
		mockMvc.perform(get("/v1/articles/" + articleId)).andExpect(jsonPath("$.results[0].font").value("SERIF"));

		mockMvc
			.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
				.content("{\"font\":\"SANS\"}"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].font").value("SANS"));

		mockMvc.perform(get("/v1/articles/" + articleId))
			.andExpect(jsonPath("$.results[0].font").value("SANS"))
			.andExpect(jsonPath("$.results[0].title").value("Draft"))
			.andExpect(jsonPath("$.results[0].contentJson.type").value("doc"));

		mockMvc.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"title\":\"Renamed\"}"));
		mockMvc.perform(get("/v1/articles/" + articleId)).andExpect(jsonPath("$.results[0].font").value("SANS"));

		mockMvc
			.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
				.content("{\"font\":\"COMIC\"}"))
			.andExpect(status().isBadRequest());
	}

	@Test
	@DisplayName("POST in an unknown project returns PROJECT_ERROR_PROJECT_NOT_FOUND")
	void createInUnknownProjectFails() throws Exception {
		mockMvc.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON).content("{\"projectId\":999999}"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("PROJECT_ERROR_PROJECT_NOT_FOUND"));
	}

	@Test
	@DisplayName("GET an unknown article returns ARTICLE_ERROR_ARTICLE_NOT_FOUND")
	void getUnknownArticleFails() throws Exception {
		mockMvc.perform(get("/v1/articles/999999"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("ARTICLE_ERROR_ARTICLE_NOT_FOUND"));
	}

	@Test
	@DisplayName("DELETE /v1/articles/{id} hides the article from GET and the project tree")
	void deleteArticle() throws Exception {
		String created = mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + "}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer articleId = JsonPath.read(created, "$.results[0].id");

		mockMvc.perform(delete("/v1/articles/" + articleId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].message").value("Article deleted."));

		mockMvc.perform(get("/v1/articles/" + articleId)).andExpect(status().isNotFound());
		mockMvc.perform(get("/v1/projects")).andExpect(jsonPath("$.results[0].projects[0].articles", hasSize(0)));
	}

}
