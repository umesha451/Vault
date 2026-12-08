package com.vault.comment.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ReopenCommentResponseDto {

	private final Long id;

	private final Boolean resolved;

}
