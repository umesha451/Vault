package com.vault.article.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.constant.ArticleConstants;
import com.vault.article.markdown.ArticleMarkdownWriter;
import com.vault.article.model.Article;
import com.vault.article.payload.response.ExportArticleResponseDto;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.ExportArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportArticleServiceImpl implements ExportArticleService {

	private final ArticleDao articleDao;

	private final ArticleMarkdownWriter articleMarkdownWriter;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ExportArticleResponseDto exportArticle(Long id) {
		log.info("exportArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));

		ExportArticleResponseDto response = new ExportArticleResponseDto();
		response
			.setFileName(articleMarkdownWriter.fileNameStem(article.getTitle()) + ArticleConstants.MARKDOWN_EXTENSION);
		response.setMarkdown(articleMarkdownWriter.toMarkdown(article.getTitle(), article.getContentJson()));

		log.info("exportArticle: execution ended");
		return response;
	}

}
