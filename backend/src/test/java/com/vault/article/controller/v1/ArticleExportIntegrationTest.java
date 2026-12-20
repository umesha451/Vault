package com.vault.article.controller.v1;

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

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import static com.vault.support.SignedInMockMvcConfig.signedInAs;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * FR-20: export one article as Markdown, or a whole project as a .zip of Markdown files.
 */
@VaultIntegrationTest
@DisplayName("Markdown Export Integration Tests")
class ArticleExportIntegrationTest {

	private static final String CONTENT = "{\"type\":\"doc\",\"content\":["
			+ "{\"type\":\"heading\",\"attrs\":{\"level\":2},\"content\":[{\"type\":\"text\",\"text\":\"Why\"}]},"
			+ "{\"type\":\"paragraph\",\"content\":[{\"type\":\"text\",\"text\":\"Slow \"},"
			+ "{\"type\":\"text\",\"text\":\"down\",\"marks\":[{\"type\":\"bold\"}]}]}]}";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserDao userDao;

	private Integer projectId;

	@BeforeEach
	void createProject() throws Exception {
		projectId = id(mockMvc.perform(
				post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Essays & Notes\"}")));
	}

	@Test
	@DisplayName("GET /v1/articles/{id}/export downloads the article as a .md file")
	void exportsArticle() throws Exception {
		Integer articleId = article("The case for a slower web", CONTENT);

		String markdown = mockMvc.perform(get("/v1/articles/" + articleId + "/export"))
			.andExpect(status().isOk())
			.andExpect(header().string("Content-Type", "text/markdown;charset=UTF-8"))
			.andExpect(header().string("Content-Disposition", "attachment; filename=\"the-case-for-a-slower-web.md\""))
			.andReturn()
			.getResponse()
			.getContentAsString(StandardCharsets.UTF_8);

		assertThat(markdown).isEqualTo("# The case for a slower web\n\n## Why\n\nSlow **down**\n");
	}

	@Test
	@DisplayName("GET /v1/projects/{id}/export downloads every active article as a .md file in a .zip")
	void exportsProject() throws Exception {
		article("First", CONTENT);
		article("First", null);
		Integer deleted = article("Deleted", CONTENT);
		mockMvc.perform(delete("/v1/articles/" + deleted)).andExpect(status().isOk());

		byte[] zip = mockMvc.perform(get("/v1/projects/" + projectId + "/export"))
			.andExpect(status().isOk())
			.andExpect(header().string("Content-Type", "application/zip"))
			.andExpect(header().string("Content-Disposition", "attachment; filename=\"essays-notes.zip\""))
			.andReturn()
			.getResponse()
			.getContentAsByteArray();

		Map<String, String> files = unzip(zip);
		assertThat(files.keySet()).containsExactly("first.md", "first-2.md");
		assertThat(files.get("first.md")).isEqualTo("# First\n\n## Why\n\nSlow **down**\n");
		assertThat(files.get("first-2.md")).isEqualTo("# First\n");
	}

	@Test
	@DisplayName("A project without articles exports an empty .zip")
	void exportsEmptyProject() throws Exception {
		byte[] zip = mockMvc.perform(get("/v1/projects/" + projectId + "/export"))
			.andExpect(status().isOk())
			.andReturn()
			.getResponse()
			.getContentAsByteArray();

		assertThat(unzip(zip)).isEmpty();
	}

	@Test
	@DisplayName("Only the owner can export: another user gets 404 for the article and the project")
	void onlyOwnerCanExport() throws Exception {
		Integer articleId = article("Secret", CONTENT);
		Long otherUserId = userDao.save(User.register("Bee", "bee@vault.local", "not-a-real-hash")).getId();

		mockMvc.perform(get("/v1/articles/" + articleId + "/export").with(authentication(signedInAs(otherUserId))))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("ARTICLE_ERROR_ARTICLE_NOT_FOUND"));
		mockMvc.perform(get("/v1/projects/" + projectId + "/export").with(authentication(signedInAs(otherUserId))))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("PROJECT_ERROR_PROJECT_NOT_FOUND"));
	}

	private Integer article(String title, String content) throws Exception {
		Integer articleId = id(mockMvc.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
			.content("{\"projectId\":" + projectId + ",\"title\":\"" + title + "\"}")));
		if (content != null) {
			mockMvc
				.perform(patch("/v1/articles/" + articleId).contentType(MediaType.APPLICATION_JSON)
					.content("{\"contentJson\":" + content + "}"))
				.andExpect(status().isOk());
		}
		return articleId;
	}

	private Integer id(ResultActions result) throws Exception {
		return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.results[0].id");
	}

	private Map<String, String> unzip(byte[] zip) throws Exception {
		Map<String, String> files = new LinkedHashMap<>();
		ZipInputStream input = new ZipInputStream(new ByteArrayInputStream(zip), StandardCharsets.UTF_8);
		for (ZipEntry entry = input.getNextEntry(); entry != null; entry = input.getNextEntry()) {
			files.put(entry.getName(), new String(input.readAllBytes(), StandardCharsets.UTF_8));
		}
		return files;
	}

}
