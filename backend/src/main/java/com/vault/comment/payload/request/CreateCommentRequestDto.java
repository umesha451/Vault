package com.vault.comment.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/** Exactly one of articleId and pieceId. Article comments carry the quoted passage. */
@Getter
@Setter
public class CreateCommentRequestDto {

	private Long articleId;

	private Long pieceId;

	@Size(max = 2000)
	private String quote;

	@NotBlank
	@Size(max = 5000)
	private String body;

}
