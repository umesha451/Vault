package com.vault.common;

import com.vault.support.VaultIntegrationTest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@VaultIntegrationTest
@DisplayName("Global Exception Handler Integration Tests")
class GlobalExceptionHandlerIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	@DisplayName("Unknown route returns the error envelope with a messageKey")
	void unknownRouteReturnsErrorEnvelope() throws Exception {
		mockMvc.perform(get("/v1/does-not-exist"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.status").value("unsuccessful"))
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_RESOURCE_NOT_FOUND"))
			.andExpect(jsonPath("$.results[0].message").value("The requested resource does not exist."));
	}

	@Test
	@DisplayName("A missing query parameter is a 400 that names it")
	void missingParameterReturnsValidationError() throws Exception {
		mockMvc.perform(get("/v1/comments"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.status").value("unsuccessful"))
			.andExpect(jsonPath("$.results[0].messageKey").value("COMMON_ERROR_VALIDATION"))
			.andExpect(jsonPath("$.results[0].message").value("Some fields are invalid: projectId"));
	}

}
