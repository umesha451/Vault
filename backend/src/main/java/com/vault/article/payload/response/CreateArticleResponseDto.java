package com.vault.article.payload.response;

import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class CreateArticleResponseDto {

	private Long id;

	private Long projectId;

	private String title;

	private OffsetDateTime updatedAt;

}
