package com.vault.auth.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum AuthMessageConstant implements MessageConstant {

	AUTH_ERROR_EMAIL_NOT_INVITED("api.error.auth.email-not-invited"),
	AUTH_ERROR_EMAIL_TAKEN("api.error.auth.email-taken"),
	AUTH_ERROR_INVALID_CREDENTIALS("api.error.auth.invalid-credentials"),
	AUTH_ERROR_UNAUTHENTICATED("api.error.auth.unauthenticated"), AUTH_ERROR_FORBIDDEN("api.error.auth.forbidden");

	private final String messageKey;

}
