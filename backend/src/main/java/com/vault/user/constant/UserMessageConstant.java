package com.vault.user.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum UserMessageConstant implements MessageConstant {

	USER_ERROR_CURRENT_USER_NOT_FOUND("api.error.user.current-user-not-found");

	private final String messageKey;

}
