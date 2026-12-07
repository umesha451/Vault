package com.vault.common.constant;

/**
 * Implemented by one enum per module. {@link #name()} is sent to the frontend as
 * {@code messageKey}; {@link #getMessageKey()} is the key in
 * {@code messages/vault-messages.properties}.
 */
public interface MessageConstant {

	String name();

	String getMessageKey();

}
