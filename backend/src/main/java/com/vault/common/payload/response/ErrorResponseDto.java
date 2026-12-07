package com.vault.common.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Error element inside {@link ResponseEntityDto#getResults()}. {@code messageKey} is the
 * message enum name and is part of the API contract with the frontend.
 */
@Getter
@AllArgsConstructor
public class ErrorResponseDto {

	private final String messageKey;

	private final String message;

}
