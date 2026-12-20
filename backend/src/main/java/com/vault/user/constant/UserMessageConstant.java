package com.vault.user.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum UserMessageConstant implements MessageConstant {

	USER_ERROR_CURRENT_USER_NOT_FOUND("api.error.user.current-user-not-found"),

	USER_ERROR_WRONG_PASSWORD("api.error.user.wrong-password"),

	USER_SUCCESS_ACCOUNT_DELETED("api.success.user.account-deleted");

	private final String messageKey;

}
