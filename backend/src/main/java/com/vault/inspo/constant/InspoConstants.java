package com.vault.inspo.constant;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.util.regex.Pattern;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class InspoConstants {

	/** A link preview is only fetched for an http(s) URL without spaces. */
	public static final Pattern HTTP_URL = Pattern.compile("^https?://\\S+$");

	public static final int MAX_URL_LENGTH = 2048;

}
