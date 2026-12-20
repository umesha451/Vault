package com.vault.common.payload.response;

import lombok.Getter;

import java.util.List;

/**
 * Envelope for every API response: a status (successful or unsuccessful) and a list of
 * results.
 */
@Getter
public class ResponseEntityDto {

	private static final String STATUS_SUCCESSFUL = "successful";

	private static final String STATUS_UNSUCCESSFUL = "unsuccessful";

	private final String status;

	private final List<Object> results;

	public ResponseEntityDto(boolean isError, Object result) {
		this.status = isError ? STATUS_UNSUCCESSFUL : STATUS_SUCCESSFUL;
		this.results = List.of(result);
	}

	public ResponseEntityDto(String message, boolean isError) {
		this.status = isError ? STATUS_UNSUCCESSFUL : STATUS_SUCCESSFUL;
		MessageResponseDto messageResponse = new MessageResponseDto();
		messageResponse.setMessage(message);
		this.results = List.of(messageResponse);
	}

}
