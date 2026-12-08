package com.vault.common.service;

import com.vault.common.constant.MessageConstant;
import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Component;

/**
 * Turns a {@link MessageConstant} into user-facing text from vault-messages.properties.
 * Shared by the global exception handler and services that answer with a message.
 */
@Component
@RequiredArgsConstructor
public class MessageResolver {

	private final MessageSource messageSource;

	public String resolve(MessageConstant messageConstant, Object... args) {
		return messageSource.getMessage(messageConstant.getMessageKey(), args, LocaleContextHolder.getLocale());
	}

}
