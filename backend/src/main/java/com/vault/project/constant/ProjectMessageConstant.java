package com.vault.project.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ProjectMessageConstant implements MessageConstant {

	PROJECT_ERROR_PROJECT_NOT_FOUND("api.error.project.project-not-found");

	private final String messageKey;

}
