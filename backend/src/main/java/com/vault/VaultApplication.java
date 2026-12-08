package com.vault;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class VaultApplication {

	public static void main(String[] args) {
		// Liquibase otherwise sends usage analytics to its servers on every start.
		System.setProperty("liquibase.analytics.enabled", "false");
		SpringApplication.run(VaultApplication.class, args);
	}

}
