package com.vault.comment.payload.response;

import com.vault.comment.type.CommentTarget;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class CreateCommentResponseDto {

	private Long id;

	private CommentTarget target;

	private Long articleId;

	private Long pieceId;

	private String quote;

	private String body;

	private OffsetDateTime createdAt;

}
