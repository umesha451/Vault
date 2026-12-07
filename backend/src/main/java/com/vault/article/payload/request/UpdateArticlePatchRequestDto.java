package com.vault.article.payload.request;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import tools.jackson.databind.JsonNode;

/** Partial update used by autosave: a null field is left unchanged. */
@Getter
@Setter
public class UpdateArticlePatchRequestDto {

	@Size(max = 300)
	private String title;

	/** TipTap document. */
	private JsonNode contentJson;

}
