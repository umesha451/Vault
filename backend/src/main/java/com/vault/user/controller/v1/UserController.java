package com.vault.user.controller.v1;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.service.GetCurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/users")
@Tag(name = "User Controller", description = "Operations on the current user")
public class UserController {

	private final GetCurrentUserService getCurrentUserService;

	@Operation(summary = "Get current user", description = "Returns the user the request acts as")
	@GetMapping(value = "/me", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getCurrentUser() {
		ResponseEntityDto response = getCurrentUserService.getCurrentUser();
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

}
