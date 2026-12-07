package com.vault.article.payload.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateArticleRequestDto {

	@NotNull
	private Long projectId;

	/** Optional; a new article starts untitled. */
	@Size(max = 300)
	private String title;

}
