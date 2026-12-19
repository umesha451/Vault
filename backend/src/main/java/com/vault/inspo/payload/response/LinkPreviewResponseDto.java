package com.vault.inspo.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Title and site name for a link. {@code isFallback} is true when the page could not be
 * read and the title is the URL itself.
 */
@Getter
@AllArgsConstructor
public class LinkPreviewResponseDto {

	private final String url;

	private final String title;

	private final String siteName;

	private final Boolean isFallback;

}
