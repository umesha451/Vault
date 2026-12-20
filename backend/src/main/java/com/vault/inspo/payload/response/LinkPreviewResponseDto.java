package com.vault.inspo.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Title and site name for a link. {@code isFallback} is true when the page could not be
 * read and the title is the URL itself.
 */
@Getter
@Setter
@NoArgsConstructor
public class LinkPreviewResponseDto {

	private String url;

	private String title;

	private String siteName;

	private Boolean isFallback;

}
