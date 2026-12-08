package com.vault.common.constant;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum CommonMessageConstant implements MessageConstant {

	COMMON_ERROR_VALIDATION("api.error.common.validation"),
	COMMON_ERROR_MALFORMED_REQUEST("api.error.common.malformed-request"),
	COMMON_ERROR_RESOURCE_NOT_FOUND("api.error.common.resource-not-found"),
	COMMON_ERROR_INTERNAL("api.error.common.internal"), COMMON_ERROR_FILE_TOO_LARGE("api.error.common.file-too-large"),
	COMMON_ERROR_FILE_STORAGE("api.error.common.file-storage"),
	COMMON_ERROR_FILE_NOT_FOUND("api.error.common.file-not-found");

	private final String messageKey;

}
