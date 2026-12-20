package com.vault.article.service;

import com.vault.article.payload.response.ExportArticleResponseDto;

public interface ExportArticleService {

	ExportArticleResponseDto exportArticle(Long id);

}
