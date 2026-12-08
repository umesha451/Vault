package com.vault.inspo.controller.v1;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("Inspo Controller Integration Tests")
class InspoControllerIntegrationTest {

	private static final byte[] PNG_BYTES = { (byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10 };

	@Autowired
	private MockMvc mockMvc;

	private Integer projectId;

	private Integer articleId;

	@BeforeEach
	void createProjectAndArticle() throws Exception {
		projectId = createProject("Essays");
		articleId = createArticle(projectId);
	}

	@Test
	@DisplayName("Creates an excerpt piece, links it, and the graph flags it for that article only")
	void createLinkAndGraph() throws Exception {
		Integer pieceId = createPiece(pieceRequest("ARTICLE", "Sloan on slowness").param("excerpt", "The room"));
		Integer otherArticleId = createArticle(projectId);

		mockMvc
			.perform(post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
				.content("{\"articleId\":" + articleId + ",\"pieceId\":" + pieceId + "}"))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.results[0].pieceId").value(pieceId));

		mockMvc
			.perform(get("/v1/inspo/graph").param("projectId", projectId.toString())
				.param("articleId", articleId.toString()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].nodes", hasSize(1)))
			.andExpect(jsonPath("$.results[0].nodes[0].title").value("Sloan on slowness"))
			.andExpect(jsonPath("$.results[0].nodes[0].type").value("ARTICLE"))
			.andExpect(jsonPath("$.results[0].nodes[0].isLinked").value(true));

		mockMvc
			.perform(get("/v1/inspo/graph").param("projectId", projectId.toString())
				.param("articleId", otherArticleId.toString()))
			.andExpect(jsonPath("$.results[0].nodes[0].isLinked").value(false));
	}

	@Test
	@DisplayName("GET /v1/inspo/pieces/{id} returns the piece")
	void getPiece() throws Exception {
		Integer pieceId = createPiece(
				pieceRequest("LINK", "  Slow web manifesto ").param("sourceUrl", "https://example.com/slow"));

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].title").value("Slow web manifesto"))
			.andExpect(jsonPath("$.results[0].sourceUrl").value("https://example.com/slow"))
			.andExpect(jsonPath("$.results[0].projectId").value(projectId))
			.andExpect(jsonPath("$.results[0].hasImage").value(false));
	}

	@Test
	@DisplayName("Uploads an image and serves it back with its media type")
	void uploadAndServeImage() throws Exception {
		Integer pieceId = createPiece(pieceRequest("IMAGE", "Moodboard")
			.file(new MockMultipartFile("file", "mood.png", "image/png", PNG_BYTES)));

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId)).andExpect(jsonPath("$.results[0].hasImage").value(true));
		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId + "/image"))
			.andExpect(status().isOk())
			.andExpect(content().contentType(MediaType.IMAGE_PNG))
			.andExpect(header().string("X-Content-Type-Options", "nosniff"))
			.andExpect(content().bytes(PNG_BYTES));
	}

	@Test
	@DisplayName("Rejects a non-image upload and a file on a non-image piece")
	void rejectsBadFiles() throws Exception {
		mockMvc
			.perform(pieceRequest("IMAGE", "Notes")
				.file(new MockMultipartFile("file", "notes.txt", "text/plain", "hi".getBytes())))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE"));

		mockMvc
			.perform(pieceRequest("LINK", "Site").param("sourceUrl", "https://example.com")
				.file(new MockMultipartFile("file", "mood.png", "image/png", PNG_BYTES)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_FILE_NOT_ALLOWED"));
	}

	@Test
	@DisplayName("Applies the per-type rules and rejects non-http URLs")
	void validatesPieces() throws Exception {
		mockMvc.perform(pieceRequest("VIDEO", "Talk").param("sourceUrl", "https://vimeo.com/1"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_YOUTUBE_URL_REQUIRED"));

		mockMvc.perform(pieceRequest("LINK", "Evil").param("sourceUrl", "javascript:alert(1)"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"));

		mockMvc.perform(pieceRequest("ARTICLE", "Empty"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_EXCERPT_REQUIRED"));
	}

	@Test
	@DisplayName("Will not link a piece to an article in another project")
	void rejectsCrossProjectLink() throws Exception {
		Integer otherProjectId = createProject("Notes");
		Integer pieceId = createPiece(
				pieceRequest(otherProjectId, "LINK", "Site").param("sourceUrl", "https://example.com"));

		mockMvc
			.perform(post("/v1/inspo/links").contentType(MediaType.APPLICATION_JSON)
				.content("{\"articleId\":" + articleId + ",\"pieceId\":" + pieceId + "}"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_LINK_TARGET_NOT_FOUND"));
	}

	@Test
	@DisplayName("DELETE /v1/inspo/pieces/{id} removes the piece from GET and the graph")
	void deletePiece() throws Exception {
		Integer pieceId = createPiece(pieceRequest("LINK", "Site").param("sourceUrl", "https://example.com"));

		mockMvc.perform(delete("/v1/inspo/pieces/" + pieceId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].message").value("Piece deleted."));

		mockMvc.perform(get("/v1/inspo/pieces/" + pieceId))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.results[0].messageKey").value("INSPO_ERROR_PIECE_NOT_FOUND"));
		mockMvc
			.perform(get("/v1/inspo/graph").param("projectId", projectId.toString())
				.param("articleId", articleId.toString()))
			.andExpect(jsonPath("$.results[0].nodes", hasSize(0)));
	}

	private MockMultipartHttpServletRequestBuilder pieceRequest(String type, String title) {
		return pieceRequest(projectId, type, title);
	}

	private MockMultipartHttpServletRequestBuilder pieceRequest(Integer inProjectId, String type, String title) {
		MockMultipartHttpServletRequestBuilder request = multipart("/v1/inspo/pieces");
		request.param("projectId", inProjectId.toString()).param("type", type).param("title", title);
		return request;
	}

	private Integer createPiece(MockMultipartHttpServletRequestBuilder request) throws Exception {
		String created = mockMvc.perform(request)
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(created, "$.results[0].id");
	}

	private Integer createProject(String name) throws Exception {
		String created = mockMvc
			.perform(
					post("/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"" + name + "\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(created, "$.results[0].id");
	}

	private Integer createArticle(Integer inProjectId) throws Exception {
		String created = mockMvc
			.perform(post("/v1/articles").contentType(MediaType.APPLICATION_JSON)
				.content("{\"projectId\":" + inProjectId + "}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(created, "$.results[0].id");
	}

}
