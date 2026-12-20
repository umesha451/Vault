package com.vault.inspo.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;

/** A piece's image and its media type, streamed as the response body (not JSON). */
@Getter
@Setter
@NoArgsConstructor
public class InspoPieceImageResponseDto {

	private Resource resource;

	private MediaType mediaType;

}
