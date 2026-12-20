package com.vault.inspo.payload.response;

import com.vault.inspo.type.InspoPieceType;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class GetInspoPieceResponseDto {

	private Long id;

	private Long projectId;

	private InspoPieceType type;

	private String title;

	private String siteName;

	private String sourceUrl;

	private String excerpt;

	/** True when the image can be fetched from GET /v1/inspo/pieces/{id}/image. */
	private Boolean isImageAvailable;

	private OffsetDateTime createdAt;

}
