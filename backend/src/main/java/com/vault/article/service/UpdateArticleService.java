package com.vault.article.service;

import com.vault.article.payload.request.UpdateArticlePatchRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;

public interface UpdateArticleService {

	ResponseEntityDto updateArticle(Long id, UpdateArticlePatchRequestDto requestDto);

}
