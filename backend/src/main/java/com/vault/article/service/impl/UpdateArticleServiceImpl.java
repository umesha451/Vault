package com.vault.article.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.mapper.ArticleMapper;
import com.vault.article.model.Article;
import com.vault.article.payload.request.UpdateArticlePatchRequestDto;
import com.vault.article.payload.response.UpdateArticleResponseDto;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.UpdateArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UpdateArticleServiceImpl implements UpdateArticleService {

	private final ArticleDao articleDao;

	private final ArticleMapper articleMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto updateArticle(Long id, UpdateArticlePatchRequestDto requestDto) {
		log.info("updateArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));

		if (requestDto.getTitle() != null) {
			article.setTitle(requestDto.getTitle().strip());
		}
		if (requestDto.getContentJson() != null) {
			article.setContentJson(requestDto.getContentJson().toString());
		}

		Article savedArticle = articleDao.saveAndFlush(article);
		UpdateArticleResponseDto response = articleMapper.articleToUpdateArticleResponseDto(savedArticle);

		log.info("updateArticle: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
