package com.vault.article.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.model.Article;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.DeleteArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Soft deletes an article. */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteArticleServiceImpl implements DeleteArticleService {

	private final ArticleDao articleDao;

	private final CurrentUserService currentUserService;

	private final MessageSource messageSource;

	@Override
	@Transactional
	public ResponseEntityDto deleteArticle(Long id) {
		log.info("deleteArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));
		article.setIsActive(false);
		articleDao.save(article);

		String message = messageSource.getMessage(
				ArticleMessageConstant.ARTICLE_SUCCESS_ARTICLE_DELETED.getMessageKey(), null,
				LocaleContextHolder.getLocale());

		log.info("deleteArticle: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
