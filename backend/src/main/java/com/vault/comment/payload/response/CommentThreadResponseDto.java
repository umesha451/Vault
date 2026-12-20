package com.vault.comment.payload.response;

import com.vault.comment.type.CommentTarget;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Setter
public class CommentThreadResponseDto {

	private Long id;

	private CommentTarget target;

	private Long articleId;

	private Long pieceId;

	private String quote;

	private String body;

	private Long authorId;

	private Boolean isResolved;

	private OffsetDateTime createdAt;

	private List<CommentThreadReplyDto> replies;

	@Getter
	@Setter
	public static class CommentThreadReplyDto {

		private Long id;

		private Long authorId;

		private String body;

		private OffsetDateTime createdAt;

	}

}
