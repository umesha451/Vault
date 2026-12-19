package com.vault.common.exception;

import com.vault.common.constant.MessageConstant;

/**
 * The request has no valid signed-in user, or the credentials are wrong. Mapped to 401.
 */
public class UnauthorizedException extends VaultException {

	public UnauthorizedException(MessageConstant messageConstant, Object... args) {
		super(messageConstant, args);
	}

}
