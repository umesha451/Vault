package com.vault.article.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface GetArticleService {

	ResponseEntityDto getArticle(Long id);

}
