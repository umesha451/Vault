package com.vault.article.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface DeleteArticleService {

	ResponseEntityDto deleteArticle(Long id);

}
