package com.vault.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Settings under {@code vault.*} in application.yml.
 *
 * @param betaAllowedEmails emails that may sign up during the beta
 * @param corsAllowedOrigins origins the frontend is served from
 * @param storageLocalDir folder for uploaded files ({@code LocalFileStorage})
 */
@ConfigurationProperties(prefix = "vault")
public record VaultProperties(List<String> betaAllowedEmails, List<String> corsAllowedOrigins, String storageLocalDir) {
}
