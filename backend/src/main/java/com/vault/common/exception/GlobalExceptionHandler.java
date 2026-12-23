package com.vault.common.exception;

import com.vault.common.constant.CommonMessageConstant;
import com.vault.common.constant.MessageConstant;
import com.vault.common.payload.response.ErrorResponseDto;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.io.IOException;

import java.util.stream.Collectors;

/**
 * The only place errors are handled. Services throw, this turns the exception into a
 * {@link ResponseEntityDto} whose single result is an {@link ErrorResponseDto}.
 */
@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

	private final MessageResolver messageResolver;

	@ExceptionHandler(EntityNotFoundException.class)
	public ResponseEntity<ResponseEntityDto> handleEntityNotFound(EntityNotFoundException exception) {
		return buildResponse(HttpStatus.NOT_FOUND, exception.getMessageConstant(), exception.getArgs());
	}

	@ExceptionHandler(UnauthorizedException.class)
	public ResponseEntity<ResponseEntityDto> handleUnauthorized(UnauthorizedException exception) {
		return buildResponse(HttpStatus.UNAUTHORIZED, exception.getMessageConstant(), exception.getArgs());
	}

	@ExceptionHandler({ ModuleException.class, ValidationException.class })
	public ResponseEntity<ResponseEntityDto> handleBadRequest(VaultException exception) {
		return buildResponse(HttpStatus.BAD_REQUEST, exception.getMessageConstant(), exception.getArgs());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ResponseEntityDto> handleArgumentNotValid(MethodArgumentNotValidException exception) {
		String fieldErrors = exception.getBindingResult()
			.getFieldErrors()
			.stream()
			.map(error -> error.getField() + ": " + error.getDefaultMessage())
			.collect(Collectors.joining(", "));
		return buildResponse(HttpStatus.BAD_REQUEST, CommonMessageConstant.COMMON_ERROR_VALIDATION, fieldErrors);
	}

	@ExceptionHandler(MissingServletRequestParameterException.class)
	public ResponseEntity<ResponseEntityDto> handleMissingParameter(MissingServletRequestParameterException exception) {
		return buildResponse(HttpStatus.BAD_REQUEST, CommonMessageConstant.COMMON_ERROR_VALIDATION,
				exception.getParameterName());
	}

	@ExceptionHandler({ HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class })
	public ResponseEntity<ResponseEntityDto> handleMalformedRequest(Exception exception) {
		return buildResponse(HttpStatus.BAD_REQUEST, CommonMessageConstant.COMMON_ERROR_MALFORMED_REQUEST);
	}

	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<ResponseEntityDto> handleNoResource(NoResourceFoundException exception) {
		return buildResponse(HttpStatus.NOT_FOUND, CommonMessageConstant.COMMON_ERROR_RESOURCE_NOT_FOUND);
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ResponseEntityDto> handleFileTooLarge(MaxUploadSizeExceededException exception) {
		return buildResponse(HttpStatus.BAD_REQUEST, CommonMessageConstant.COMMON_ERROR_FILE_TOO_LARGE);
	}

	/** Storage failures propagate here from FileStorage; services do not catch them. */
	@ExceptionHandler(IOException.class)
	public ResponseEntity<ResponseEntityDto> handleFileStorage(IOException exception) {
		log.error("handleFileStorage: file storage failed", exception);
		return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, CommonMessageConstant.COMMON_ERROR_FILE_STORAGE);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ResponseEntityDto> handleUnexpected(Exception exception) {
		log.error("handleUnexpected: unhandled exception", exception);
		return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, CommonMessageConstant.COMMON_ERROR_INTERNAL);
	}

	private ResponseEntity<ResponseEntityDto> buildResponse(HttpStatus status, MessageConstant messageConstant,
			Object... args) {
		String message = messageResolver.resolve(messageConstant, args);
		ErrorResponseDto error = new ErrorResponseDto();
		error.setMessageKey(messageConstant.name());
		error.setMessage(message);
		return new ResponseEntity<>(new ResponseEntityDto(true, error), status);
	}

}
