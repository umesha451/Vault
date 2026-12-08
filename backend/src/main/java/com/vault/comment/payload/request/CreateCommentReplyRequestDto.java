package com.vault.comment.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateCommentReplyRequestDto {

	@NotBlank
	@Size(max = 5000)
	private String body;

}
