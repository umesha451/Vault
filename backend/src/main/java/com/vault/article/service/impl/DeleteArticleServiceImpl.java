package com.vault.article.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.model.Article;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.DeleteArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Soft deletes an article. */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteArticleServiceImpl implements DeleteArticleService {

	private final ArticleDao articleDao;

	private final CurrentUserService currentUserService;

	private final MessageResolver messageResolver;

	@Override
	@Transactional
	public ResponseEntityDto deleteArticle(Long id) {
		log.info("deleteArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));
		article.deactivate();
		articleDao.save(article);

		String message = messageResolver.resolve(ArticleMessageConstant.ARTICLE_SUCCESS_ARTICLE_DELETED);

		log.info("deleteArticle: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
