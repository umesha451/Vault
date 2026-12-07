package com.vault.article.controller.v1;

import com.vault.article.payload.request.CreateArticleRequestDto;
import com.vault.article.payload.request.UpdateArticlePatchRequestDto;
import com.vault.article.service.CreateArticleService;
import com.vault.article.service.DeleteArticleService;
import com.vault.article.service.GetArticleService;
import com.vault.article.service.UpdateArticleService;
import com.vault.common.payload.response.ResponseEntityDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/articles")
@Tag(name = "Article Controller", description = "Operations on articles")
public class ArticleController {

	private final CreateArticleService createArticleService;

	private final GetArticleService getArticleService;

	private final UpdateArticleService updateArticleService;

	private final DeleteArticleService deleteArticleService;

	@Operation(summary = "Create article", description = "Creates an untitled article in a project")
	@PostMapping(produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createArticle(@Valid @RequestBody CreateArticleRequestDto requestDto) {
		ResponseEntityDto response = createArticleService.createArticle(requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

	@Operation(summary = "Get article", description = "Returns an article with its content")
	@GetMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getArticle(@PathVariable Long id) {
		ResponseEntityDto response = getArticleService.getArticle(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Update article", description = "Partially updates title and/or content (autosave)")
	@PatchMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> updateArticle(@PathVariable Long id,
			@Valid @RequestBody UpdateArticlePatchRequestDto requestDto) {
		ResponseEntityDto response = updateArticleService.updateArticle(id, requestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Delete article", description = "Soft deletes an article")
	@DeleteMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> deleteArticle(@PathVariable Long id) {
		ResponseEntityDto response = deleteArticleService.deleteArticle(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

}
