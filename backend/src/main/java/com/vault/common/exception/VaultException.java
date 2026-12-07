package com.vault.common.exception;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;

/**
 * Base of the exceptions services throw. Never caught locally:
 * {@link GlobalExceptionHandler} turns them into the error response.
 */
@Getter
public abstract class VaultException extends RuntimeException {

	private final transient MessageConstant messageConstant;

	private final transient Object[] args;

	protected VaultException(MessageConstant messageConstant, Object... args) {
		super(messageConstant.getMessageKey());
		this.messageConstant = messageConstant;
		this.args = args;
	}

}
