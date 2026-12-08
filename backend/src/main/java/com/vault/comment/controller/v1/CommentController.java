package com.vault.comment.controller.v1;

import com.vault.comment.payload.request.CreateCommentReplyRequestDto;
import com.vault.comment.payload.request.CreateCommentRequestDto;
import com.vault.comment.service.CreateCommentReplyService;
import com.vault.comment.service.CreateCommentService;
import com.vault.comment.service.GetCommentThreadService;
import com.vault.comment.service.GetCommentsService;
import com.vault.comment.service.ReopenCommentService;
import com.vault.comment.service.ResolveCommentService;
import com.vault.common.payload.response.ResponseEntityDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/comments")
@Tag(name = "Comment Controller", description = "Comment threads on articles and Inspo pieces")
public class CommentController {

	private final GetCommentsService getCommentsService;

	private final GetCommentThreadService getCommentThreadService;

	private final CreateCommentService createCommentService;

	private final CreateCommentReplyService createCommentReplyService;

	private final ResolveCommentService resolveCommentService;

	private final ReopenCommentService reopenCommentService;

	@Operation(summary = "List open comments", description = "Open comments in a project, newest first")
	@GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getComments(@RequestParam Long projectId) {
		ResponseEntityDto response = getCommentsService.getComments(projectId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Get thread", description = "A comment with its replies")
	@GetMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getCommentThread(@PathVariable Long id) {
		ResponseEntityDto response = getCommentThreadService.getCommentThread(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Create comment", description = "Comments on an article passage or an Inspo piece")
	@PostMapping(produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createComment(@Valid @RequestBody CreateCommentRequestDto requestDto) {
		ResponseEntityDto response = createCommentService.createComment(requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

	@Operation(summary = "Reply", description = "Adds a reply to a thread")
	@PostMapping(value = "/{id}/replies", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createCommentReply(@PathVariable Long id,
			@Valid @RequestBody CreateCommentReplyRequestDto requestDto) {
		ResponseEntityDto response = createCommentReplyService.createCommentReply(id, requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

	@Operation(summary = "Resolve", description = "Marks a thread resolved")
	@PatchMapping(value = "/{id}/resolve", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> resolveComment(@PathVariable Long id) {
		ResponseEntityDto response = resolveCommentService.resolveComment(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Reopen", description = "Undoes resolve")
	@PatchMapping(value = "/{id}/reopen", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> reopenComment(@PathVariable Long id) {
		ResponseEntityDto response = reopenCommentService.reopenComment(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

}
