package com.vault.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.List;

/**
 * Settings under {@code vault.*} in application.yml.
 *
 * @param betaAllowedEmails emails that may sign up during the beta
 * @param corsAllowedOrigins origins the frontend is served from
 * @param storageLocalDir folder for uploaded files ({@code LocalFileStorage})
 * @param linkPreview limits for fetching link titles
 */
@ConfigurationProperties(prefix = "vault")
public record VaultProperties(List<String> betaAllowedEmails, List<String> corsAllowedOrigins, String storageLocalDir,
		LinkPreview linkPreview) {

	/**
	 * @param timeout total time allowed for one preview, redirects included
	 * @param maxBytes most bytes read from a page (the title is in its head)
	 * @param maxRedirects redirects followed, each checked like the first URL
	 * @param allowPrivateHosts only for tests against a local server: never in production
	 */
	public record LinkPreview(Duration timeout, int maxBytes, int maxRedirects, boolean allowPrivateHosts) {
	}

}
