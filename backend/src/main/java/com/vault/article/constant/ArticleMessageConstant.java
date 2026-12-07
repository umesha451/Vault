package com.vault.article.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ArticleMessageConstant implements MessageConstant {

	ARTICLE_ERROR_ARTICLE_NOT_FOUND("api.error.article.article-not-found"),
	ARTICLE_SUCCESS_ARTICLE_DELETED("api.success.article.article-deleted");

	private final String messageKey;

}
