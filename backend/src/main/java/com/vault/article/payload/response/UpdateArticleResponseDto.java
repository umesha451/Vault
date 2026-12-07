package com.vault.article.payload.response;

import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class UpdateArticleResponseDto {

	private Long id;

	private String title;

	private OffsetDateTime updatedAt;

}
