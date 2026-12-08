package com.vault.comment.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ResolveCommentResponseDto {

	private final Long id;

	private final Boolean resolved;

}
