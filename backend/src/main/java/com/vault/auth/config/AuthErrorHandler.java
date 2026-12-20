package com.vault.auth.config;

import com.vault.auth.constant.AuthMessageConstant;
import com.vault.common.constant.MessageConstant;
import com.vault.common.payload.response.ErrorResponseDto;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Writes security-filter rejections (no session: 401, missing CSRF token: 403) in the
 * same {@link ResponseEntityDto} shape as {@code GlobalExceptionHandler}, which these
 * requests never reach.
 */
@Component
@RequiredArgsConstructor
public class AuthErrorHandler implements AuthenticationEntryPoint, AccessDeniedHandler {

	private final MessageResolver messageResolver;

	private final JsonMapper jsonMapper;

	@Override
	public void commence(HttpServletRequest request, HttpServletResponse response,
			AuthenticationException authException) throws IOException {
		write(response, HttpStatus.UNAUTHORIZED, AuthMessageConstant.AUTH_ERROR_UNAUTHENTICATED);
	}

	@Override
	public void handle(HttpServletRequest request, HttpServletResponse response,
			AccessDeniedException accessDeniedException) throws IOException {
		write(response, HttpStatus.FORBIDDEN, AuthMessageConstant.AUTH_ERROR_FORBIDDEN);
	}

	private void write(HttpServletResponse response, HttpStatus status, MessageConstant messageConstant)
			throws IOException {
		ErrorResponseDto error = new ErrorResponseDto();
		error.setMessageKey(messageConstant.name());
		error.setMessage(messageResolver.resolve(messageConstant));
		response.setStatus(status.value());
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding(StandardCharsets.UTF_8.name());
		jsonMapper.writeValue(response.getOutputStream(), new ResponseEntityDto(true, error));
	}

}
