package com.vault.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Settings under {@code vault.*} in application.yml.
 *
 * @param singleUserEmail email of the seeded user that every request acts as until auth
 * is added
 * @param corsAllowedOrigins origins the frontend is served from
 */
@ConfigurationProperties(prefix = "vault")
public record VaultProperties(String singleUserEmail, List<String> corsAllowedOrigins) {
}
