package com.vault.inspo.type;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Image formats an Inspo image piece accepts, with the extension its file is stored
 * under.
 */
@Getter
@RequiredArgsConstructor
public enum InspoImageType {

	PNG("image/png", "png"), JPEG("image/jpeg", "jpg"), GIF("image/gif", "gif"), WEBP("image/webp", "webp");

	private final String contentType;

	private final String extension;

	/**
	 * The type for an upload's content type, or null when it is not an accepted image.
	 */
	public static InspoImageType fromContentType(String contentType) {
		for (InspoImageType type : values()) {
			if (type.contentType.equals(contentType)) {
				return type;
			}
		}
		return null;
	}

}
