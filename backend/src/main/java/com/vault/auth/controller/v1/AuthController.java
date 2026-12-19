package com.vault.auth.controller.v1;

import com.vault.auth.payload.request.SignInRequestDto;
import com.vault.auth.payload.request.SignUpRequestDto;
import com.vault.auth.service.SignInService;
import com.vault.auth.service.SignUpService;
import com.vault.common.payload.response.ResponseEntityDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sign-up and sign-in. Sign-out is the security filter at POST /v1/auth/sign-out. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/auth")
@Tag(name = "Auth Controller", description = "Sign up and sign in")
public class AuthController {

	private final SignUpService signUpService;

	private final SignInService signInService;

	@Operation(summary = "Sign up", description = "Creates an account for an allow-listed email and signs in")
	@PostMapping(value = "/sign-up", consumes = MediaType.APPLICATION_JSON_VALUE,
			produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> signUp(@Valid @RequestBody SignUpRequestDto signUpRequestDto,
			HttpServletRequest request, HttpServletResponse response) {
		ResponseEntityDto result = signUpService.signUp(signUpRequestDto, request, response);
		return new ResponseEntity<>(result, HttpStatus.CREATED);
	}

	@Operation(summary = "Sign in", description = "Checks email and password and starts a session")
	@PostMapping(value = "/sign-in", consumes = MediaType.APPLICATION_JSON_VALUE,
			produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> signIn(@Valid @RequestBody SignInRequestDto signInRequestDto,
			HttpServletRequest request, HttpServletResponse response) {
		ResponseEntityDto result = signInService.signIn(signInRequestDto, request, response);
		return new ResponseEntity<>(result, HttpStatus.OK);
	}

}
