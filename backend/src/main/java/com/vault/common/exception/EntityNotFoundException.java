package com.vault.common.exception;

import com.vault.common.constant.MessageConstant;

/** A requested record does not exist (or is soft deleted). Mapped to 404. */
public class EntityNotFoundException extends VaultException {

	public EntityNotFoundException(MessageConstant messageConstant, Object... args) {
		super(messageConstant, args);
	}

}
