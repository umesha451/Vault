package com.vault.comment.payload.response;

import com.vault.comment.type.CommentTarget;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.util.List;

/** Open comments of a project, for the Comments view and the article's bubbles. */
@Getter
@Setter
@NoArgsConstructor
public class CommentListResponseDto {

	private List<CommentListItemDto> comments;

	@Getter
	@Setter
	@NoArgsConstructor
	public static class CommentListItemDto {

		private Long id;

		private CommentTarget target;

		private Long articleId;

		private Long pieceId;

		/** Title of the article or piece. */
		private String targetTitle;

		private String quote;

		private String body;

		private Long authorId;

		private Long replyCount;

		private OffsetDateTime createdAt;

	}

}
