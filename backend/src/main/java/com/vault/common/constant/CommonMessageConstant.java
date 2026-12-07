package com.vault.common.constant;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum CommonMessageConstant implements MessageConstant {

	COMMON_ERROR_VALIDATION("api.error.common.validation"),
	COMMON_ERROR_MALFORMED_REQUEST("api.error.common.malformed-request"),
	COMMON_ERROR_RESOURCE_NOT_FOUND("api.error.common.resource-not-found"),
	COMMON_ERROR_INTERNAL("api.error.common.internal");

	private final String messageKey;

}
