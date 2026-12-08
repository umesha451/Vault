package com.vault.comment.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum CommentMessageConstant implements MessageConstant {

	COMMENT_ERROR_COMMENT_NOT_FOUND("api.error.comment.comment-not-found"),
	COMMENT_ERROR_TARGET_REQUIRED("api.error.comment.target-required"),
	COMMENT_ERROR_QUOTE_REQUIRED("api.error.comment.quote-required");

	private final String messageKey;

}
