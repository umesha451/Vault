package com.vault.comment.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ResolveCommentResponseDto {

	private Long id;

	private Boolean isResolved;

}
