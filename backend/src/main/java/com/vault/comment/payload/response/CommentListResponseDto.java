package com.vault.comment.payload.response;

import com.vault.comment.type.CommentTarget;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.List;

/** Open comments of a project, for the Comments view and the article's bubbles. */
@Getter
@AllArgsConstructor
public class CommentListResponseDto {

	private final List<CommentListItemDto> comments;

	@Getter
	@AllArgsConstructor
	public static class CommentListItemDto {

		private final Long id;

		private final CommentTarget target;

		private final Long articleId;

		private final Long pieceId;

		/** Title of the article or piece. */
		private final String targetTitle;

		private final String quote;

		private final String body;

		private final Long authorId;

		private final Long replyCount;

		private final OffsetDateTime createdAt;

	}

}
