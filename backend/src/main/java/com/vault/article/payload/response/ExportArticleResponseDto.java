package com.vault.article.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One article as a Markdown file, sent as a download (not JSON). */
@Getter
@Setter
@NoArgsConstructor
public class ExportArticleResponseDto {

	private String fileName;

	private String markdown;

}
