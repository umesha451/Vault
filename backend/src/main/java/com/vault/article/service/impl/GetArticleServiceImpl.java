package com.vault.article.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.mapper.ArticleMapper;
import com.vault.article.model.Article;
import com.vault.article.payload.response.GetArticleResponseDto;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.GetArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetArticleServiceImpl implements GetArticleService {

	private final ArticleDao articleDao;

	private final ArticleMapper articleMapper;

	private final CurrentUserService currentUserService;

	private final JsonMapper jsonMapper;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getArticle(Long id) {
		log.info("getArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));

		GetArticleResponseDto response = articleMapper.articleToGetArticleResponseDto(article);
		if (article.getContentJson() != null) {
			response.setContentJson(jsonMapper.readTree(article.getContentJson()));
		}

		log.info("getArticle: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
