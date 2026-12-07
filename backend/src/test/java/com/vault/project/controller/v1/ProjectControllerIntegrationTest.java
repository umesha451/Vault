package com.vault.project.controller.v1;

import com.jayway.jsonpath.JsonPath;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("Project Controller Integration Tests")
class ProjectControllerIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	@DisplayName("POST /v1/projects creates a project and GET /v1/projects lists it with its articles")
	void createProjectThenListTree() throws Exception {
		String created = mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"  Essays  \"}"))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.status").value("successful"))
			.andExpect(jsonPath("$.results[0].name").value("Essays"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer projectId = JsonPath.read(created, "$.results[0].id");

		mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + projectId + ",\"title\":\"First draft\"}"))
			.andExpect(status().isCreated());

		mockMvc.perform(get("/v1/projects"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].projects", hasSize(1)))
			.andExpect(jsonPath("$.results[0].projects[0].name").value("Essays"))
			.andExpect(jsonPath("$.results[0].projects[0].articles", hasSize(1)))
			.andExpect(jsonPath("$.results[0].projects[0].articles[0].title").value("First draft"));
	}

	@Test
	@DisplayName("GET /v1/projects returns a project without articles with an empty list")
	void projectWithoutArticlesHasEmptyList() throws Exception {
		mockMvc.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Notes\"}"))
			.andExpect(status().isCreated());

		mockMvc.perform(get("/v1/projects"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].projects[0].articles", hasSize(0)));
	}

	@Test
	@DisplayName("POST /v1/projects with a blank name returns COMMON_ERROR_VALIDATION")
	void createProjectWithBlankNameFails() throws Exception {
		mockMvc.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"  \"}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.status").value("unsuccessful"))
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"));
	}

}
