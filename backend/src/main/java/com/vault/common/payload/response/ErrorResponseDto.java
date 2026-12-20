package com.vault.common.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Error element inside {@link ResponseEntityDto#getResults()}. {@code messageKey} is the
 * message enum name and is part of the API contract with the frontend.
 */
@Getter
@Setter
@NoArgsConstructor
public class ErrorResponseDto {

	private String messageKey;

	private String message;

}
