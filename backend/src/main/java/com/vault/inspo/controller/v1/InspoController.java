package com.vault.inspo.controller.v1;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.payload.request.CreateInspoLinkRequestDto;
import com.vault.inspo.payload.request.CreateInspoPieceRequestDto;
import com.vault.inspo.payload.request.UpdateInspoPiecePatchRequestDto;
import com.vault.inspo.payload.response.InspoPieceImageResponseDto;
import com.vault.inspo.service.CreateInspoLinkService;
import com.vault.inspo.service.CreateInspoPieceService;
import com.vault.inspo.service.DeleteInspoPieceService;
import com.vault.inspo.service.GetInspoGraphService;
import com.vault.inspo.service.GetInspoPieceImageService;
import com.vault.inspo.service.GetInspoPieceService;
import com.vault.inspo.service.GetLinkPreviewService;
import com.vault.inspo.service.UpdateInspoPieceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/inspo")
@Tag(name = "Inspo Controller", description = "Inspiration pieces and their links to articles")
public class InspoController {

	private final CreateInspoPieceService createInspoPieceService;

	private final GetInspoPieceService getInspoPieceService;

	private final GetInspoPieceImageService getInspoPieceImageService;

	private final DeleteInspoPieceService deleteInspoPieceService;

	private final GetInspoGraphService getInspoGraphService;

	private final CreateInspoLinkService createInspoLinkService;

	private final GetLinkPreviewService getLinkPreviewService;

	private final UpdateInspoPieceService updateInspoPieceService;

	@Operation(summary = "Create piece", description = "Adds an excerpt, image, YouTube video or link (multipart)")
	@PostMapping(value = "/pieces", consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
			produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createInspoPiece(
			@Valid @ModelAttribute CreateInspoPieceRequestDto requestDto) throws IOException {
		ResponseEntityDto response = createInspoPieceService.createInspoPiece(requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

	@Operation(summary = "Get piece", description = "Returns a piece for its editor tab")
	@GetMapping(value = "/pieces/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getInspoPiece(@PathVariable Long id) {
		ResponseEntityDto response = getInspoPieceService.getInspoPiece(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Get piece image", description = "Streams an image piece's file")
	@GetMapping("/pieces/{id}/image")
	public ResponseEntity<Resource> getInspoPieceImage(@PathVariable Long id) {
		InspoPieceImageResponseDto image = getInspoPieceImageService.getInspoPieceImage(id);
		return ResponseEntity.ok()
			.contentType(image.getMediaType())
			.header("X-Content-Type-Options", "nosniff")
			.header(HttpHeaders.CONTENT_DISPOSITION, "inline")
			.cacheControl(CacheControl.noCache().cachePrivate())
			.body(image.getResource());
	}

	@Operation(summary = "Move piece",
			description = "Moves a piece to another project; its comments follow and its graph links are removed")
	@PatchMapping(value = "/pieces/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> updateInspoPiece(@PathVariable Long id,
			@Valid @RequestBody UpdateInspoPiecePatchRequestDto requestDto) {
		ResponseEntityDto response = updateInspoPieceService.updateInspoPiece(id, requestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Delete piece", description = "Soft deletes a piece")
	@DeleteMapping(value = "/pieces/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> deleteInspoPiece(@PathVariable Long id) {
		ResponseEntityDto response = deleteInspoPieceService.deleteInspoPiece(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Get link preview",
			description = "Reads a public page's title and site name; falls back to the URL when it cannot")
	@GetMapping(value = "/link-preview", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getLinkPreview(@RequestParam String url) {
		ResponseEntityDto response = getLinkPreviewService.getLinkPreview(url);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Get Inspo graph",
			description = "The project's pieces, flagged when linked to the article (the hub)")
	@GetMapping(value = "/graph", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getInspoGraph(@RequestParam Long projectId, @RequestParam Long articleId) {
		ResponseEntityDto response = getInspoGraphService.getInspoGraph(projectId, articleId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Link piece to article", description = "Connects a piece to an article in the graph")
	@PostMapping(value = "/links", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createInspoLink(@Valid @RequestBody CreateInspoLinkRequestDto requestDto) {
		ResponseEntityDto response = createInspoLinkService.createInspoLink(requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

}
