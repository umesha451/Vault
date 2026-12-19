package com.vault.inspo.controller.v1;

import com.jayway.jsonpath.JsonPath;
import com.vault.support.TestWebServer;
import com.vault.support.VaultIntegrationTest;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.anonymous;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** FR-5 link previews through the API, against a local web server. */
@VaultIntegrationTest
@DisplayName("Link Preview Integration Tests")
class LinkPreviewIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	private TestWebServer server;

	private Integer projectId;

	@BeforeEach
	void setUp() throws Exception {
		server = new TestWebServer().page("/essay", "text/html", """
				<head><meta property="og:title" content="Calm technology">
				<meta property="og:site_name" content="Calm Journal"></head>""");
		String created = mockMvc
			.perform(post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Essays\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		projectId = JsonPath.read(created, "$.results[0].id");
	}

	@AfterEach
	void tearDown() {
		server.close();
	}

	@Test
	@DisplayName("GET /v1/inspo/link-preview returns the page title and site name")
	void previewsLink() throws Exception {
		mockMvc.perform(get("/v1/inspo/link-preview").param("url", server.url("/essay")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value("Calm technology"))
			.andExpect(jsonPath("$.results[0].siteName").value("Calm Journal"))
			.andExpect(jsonPath("$.results[0].isFallback").value(false));
	}

	@Test
	@DisplayName("GET /v1/inspo/link-preview falls back to the URL when the page cannot be read")
	void previewFallsBack() throws Exception {
		String unreachable = "http://127.0.0.1:1/gone";
		mockMvc.perform(get("/v1/inspo/link-preview").param("url", unreachable))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value(unreachable))
			.andExpect(jsonPath("$.results[0].siteName").value("127.0.0.1"))
			.andExpect(jsonPath("$.results[0].isFallback").value(true));
	}

	@Test
	@DisplayName("GET /v1/inspo/link-preview refuses anything but an http(s) URL")
	void previewRefusesBadUrls() throws Exception {
		for (String url : new String[] { "javascript:alert(1)", "file:///etc/passwd", "not a url", "" }) {
			mockMvc.perform(get("/v1/inspo/link-preview").param("url", url))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_URL_INVALID"));
		}
	}

	@Test
	@DisplayName("A link created without a title gets the page title and site name")
	void createFillsTitle() throws Exception {
		String created = mockMvc
			.perform(multipart("/v1/inspo/pieces").param("projectId", projectId.toString())
				.param("type", "LINK")
				.param("sourceUrl", server.url("/essay")))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].title").value("Calm technology"))
			.andExpect(jsonPath("$.results[0].siteName").value("Calm Journal"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		Integer pieceId = JsonPath.read(created, "$.results[0].id");

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId))
			.andExpect(jsonPath("$.results[0].siteName").value("Calm Journal"));
	}

	@Test
	@DisplayName("A title the writer typed is kept and no page is fetched")
	void createKeepsTypedTitle() throws Exception {
		mockMvc
			.perform(multipart("/v1/inspo/pieces").param("projectId", projectId.toString())
				.param("type", "LINK")
				.param("title", "My own title")
				.param("siteName", "Calm Journal")
				.param("sourceUrl", server.url("/essay")))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].title").value("My own title"))
			.andExpect(jsonPath("$.results[0].siteName").value("Calm Journal"));
		assertThat(server.requestCount()).isZero();
	}

	@Test
	@DisplayName("A piece with neither title nor link is refused with INSPO_ERROR_TITLE_REQUIRED")
	void createWithoutTitleOrLinkFails() throws Exception {
		mockMvc
			.perform(multipart("/v1/inspo/pieces").param("projectId", projectId.toString())
				.param("type", "ARTICLE")
				.param("excerpt", "A quote"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_TITLE_REQUIRED"));
	}

	@Test
	@DisplayName("Signed-out visitors cannot use the preview endpoint")
	void previewNeedsSignIn() throws Exception {
		mockMvc.perform(get("/v1/inspo/link-preview").param("url", server.url("/essay")).with(anonymous()))
			.andExpect(status().isUnauthorized());
	}

}
