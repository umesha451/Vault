package com.vault.article.service;

import com.vault.article.payload.request.CreateArticleRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;

public interface CreateArticleService {

	ResponseEntityDto createArticle(CreateArticleRequestDto requestDto);

}
