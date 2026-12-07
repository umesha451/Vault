package com.vault.article.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ArticleMessageConstant implements MessageConstant {

	ARTICLE_ERROR_ARTICLE_NOT_FOUND("api.error.article.article-not-found");

	private final String messageKey;

}
