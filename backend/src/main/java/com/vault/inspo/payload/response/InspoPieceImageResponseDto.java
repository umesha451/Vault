package com.vault.inspo.payload.response;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;

/** A piece's image and its media type, streamed as the response body (not JSON). */
public record InspoPieceImageResponseDto(Resource resource, MediaType mediaType) {
}
