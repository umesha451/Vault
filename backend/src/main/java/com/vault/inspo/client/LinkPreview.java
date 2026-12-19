package com.vault.inspo.client;

/**
 * What a link preview found: the page title and the site's name. When the page could not
 * be read, the title is the URL itself and the site name its host.
 */
public record LinkPreview(String title, String siteName, boolean isFallback) {

}
