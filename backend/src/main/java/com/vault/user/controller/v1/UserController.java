package com.vault.user.controller.v1;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.payload.request.DeleteCurrentUserRequestDto;
import com.vault.user.service.DeleteCurrentUserService;
import com.vault.user.service.GetCurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/users")
@Tag(name = "User Controller", description = "Operations on the current user")
public class UserController {

	private final GetCurrentUserService getCurrentUserService;

	private final DeleteCurrentUserService deleteCurrentUserService;

	@Operation(summary = "Get current user", description = "Returns the user the request acts as")
	@GetMapping(value = "/me", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getCurrentUser() {
		ResponseEntityDto response = getCurrentUserService.getCurrentUser();
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Delete current user",
			description = "Deletes the account and all its data after checking the password, then signs out")
	@DeleteMapping(value = "/me", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> deleteCurrentUser(
			@Valid @RequestBody DeleteCurrentUserRequestDto deleteCurrentUserRequestDto, HttpServletRequest request)
			throws ServletException {
		ResponseEntityDto response = deleteCurrentUserService.deleteCurrentUser(deleteCurrentUserRequestDto, request);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

}
