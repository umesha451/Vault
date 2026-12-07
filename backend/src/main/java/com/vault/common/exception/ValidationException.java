package com.vault.common.exception;

import com.vault.common.constant.MessageConstant;

/** The input is invalid. Mapped to 400. */
public class ValidationException extends VaultException {

	public ValidationException(MessageConstant messageConstant, Object... args) {
		super(messageConstant, args);
	}

}
