package com.vault.common.exception;

import com.vault.common.constant.MessageConstant;

/** A business rule was broken. Mapped to 400. */
public class ModuleException extends VaultException {

	public ModuleException(MessageConstant messageConstant, Object... args) {
		super(messageConstant, args);
	}

}
