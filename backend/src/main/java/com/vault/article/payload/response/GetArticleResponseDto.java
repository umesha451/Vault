package com.vault.article.payload.response;

import lombok.Getter;
import lombok.Setter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

@Getter
@Setter
public class GetArticleResponseDto {

	private Long id;

	private Long projectId;

	private String title;

	/** TipTap document; null for an article that was never edited. */
	private JsonNode contentJson;

	private OffsetDateTime updatedAt;

}
