package com.vault.article.service.impl;

import com.vault.article.mapper.ArticleMapper;
import com.vault.article.model.Article;
import com.vault.article.payload.request.CreateArticleRequestDto;
import com.vault.article.payload.response.CreateArticleResponseDto;
import com.vault.article.repository.ArticleDao;
import com.vault.article.service.CreateArticleService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.model.Project;
import com.vault.project.repository.ProjectDao;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CreateArticleServiceImpl implements CreateArticleService {

	private final ArticleDao articleDao;

	private final ProjectDao projectDao;

	private final ArticleMapper articleMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto createArticle(CreateArticleRequestDto requestDto) {
		log.info("createArticle: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = projectDao.findByIdAndOwnerIdAndIsActiveTrue(requestDto.getProjectId(), currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));

		Article article = new Article();
		article.setProject(project);
		if (requestDto.getTitle() != null) {
			article.setTitle(requestDto.getTitle().strip());
		}

		Article savedArticle = articleDao.saveAndFlush(article);
		CreateArticleResponseDto response = articleMapper.articleToCreateArticleResponseDto(savedArticle);

		log.info("createArticle: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
