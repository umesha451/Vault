package com.vault.comment.payload.response;

import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class CreateCommentReplyResponseDto {

	private Long id;

	private Long commentId;

	private String body;

	private OffsetDateTime createdAt;

}
