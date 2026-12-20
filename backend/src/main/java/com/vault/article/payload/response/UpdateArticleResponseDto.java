package com.vault.article.payload.response;

import com.vault.article.type.ArticleFont;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class UpdateArticleResponseDto {

	private Long id;

	private String title;

	private ArticleFont font;

	private OffsetDateTime updatedAt;

}
