package com.vault.inspo.client;

/**
 * Reads the public title and site name of a web page. Never throws: falls back to the
 * URL.
 */
public interface LinkPreviewClient {

	LinkPreview fetch(String url);

}
