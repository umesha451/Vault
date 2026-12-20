package com.vault.project.repository.impl;

import com.vault.article.model.Article;
import com.vault.article.model.Article_;
import com.vault.project.model.Project;
import com.vault.project.model.Project_;
import com.vault.project.payload.response.ProjectTreeResponseDto;
import com.vault.project.payload.response.ProjectTreeResponseDto.ProjectTreeArticleDto;
import com.vault.project.payload.response.ProjectTreeResponseDto.ProjectTreeProjectDto;
import com.vault.project.repository.ProjectRepository;
import com.vault.project.repository.projection.ProjectExportRow;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Tuple;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaDelete;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Root;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class ProjectRepositoryImpl implements ProjectRepository {

	private static final String PROJECT_ID = "projectId";

	private static final String PROJECT_NAME = "projectName";

	private static final String ARTICLE_ID = "articleId";

	private static final String ARTICLE_TITLE = "articleTitle";

	private final EntityManager entityManager;

	@Override
	public ProjectTreeResponseDto findProjectTree(Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Tuple> query = criteriaBuilder.createTupleQuery();
		Root<Project> project = query.from(Project.class);
		Join<Project, Article> article = project.join(Project_.articles, JoinType.LEFT);
		article.on(criteriaBuilder.isTrue(article.get(Article_.isActive)));

		query
			.multiselect(project.get(Project_.id).alias(PROJECT_ID), project.get(Project_.name).alias(PROJECT_NAME),
					article.get(Article_.id).alias(ARTICLE_ID), article.get(Article_.title).alias(ARTICLE_TITLE))
			.where(criteriaBuilder.equal(project.get(Project_.ownerId), ownerId),
					criteriaBuilder.isTrue(project.get(Project_.isActive)))
			.orderBy(criteriaBuilder.asc(project.get(Project_.createdAt)),
					criteriaBuilder.asc(project.get(Project_.id)), criteriaBuilder.asc(article.get(Article_.createdAt)),
					criteriaBuilder.asc(article.get(Article_.id)));

		Map<Long, ProjectTreeProjectDto> projects = new LinkedHashMap<>();
		for (Tuple row : entityManager.createQuery(query).getResultList()) {
			ProjectTreeProjectDto projectDto = projects.computeIfAbsent(row.get(PROJECT_ID, Long.class), id -> {
				ProjectTreeProjectDto newProject = new ProjectTreeProjectDto();
				newProject.setId(id);
				newProject.setName(row.get(PROJECT_NAME, String.class));
				newProject.setArticles(new ArrayList<>());
				return newProject;
			});
			Long articleId = row.get(ARTICLE_ID, Long.class);
			if (articleId != null) {
				ProjectTreeArticleDto articleDto = new ProjectTreeArticleDto();
				articleDto.setId(articleId);
				articleDto.setTitle(row.get(ARTICLE_TITLE, String.class));
				projectDto.getArticles().add(articleDto);
			}
		}
		ProjectTreeResponseDto response = new ProjectTreeResponseDto();
		response.setProjects(new ArrayList<>(projects.values()));
		return response;
	}

	@Override
	public int deleteProjectAndContents(Long id, Long ownerId) {
		CriteriaBuilder builder = entityManager.getCriteriaBuilder();
		CriteriaDelete<Project> delete = builder.createCriteriaDelete(Project.class);
		Root<Project> project = delete.from(Project.class);
		delete.where(builder.equal(project.get(Project_.id), id),
				builder.equal(project.get(Project_.ownerId), ownerId));
		return entityManager.createQuery(delete).executeUpdate();
	}

	@Override
	public List<ProjectExportRow> findProjectExport(Long id, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<ProjectExportRow> query = criteriaBuilder.createQuery(ProjectExportRow.class);
		Root<Project> project = query.from(Project.class);
		Join<Project, Article> article = project.join(Project_.articles, JoinType.LEFT);
		article.on(criteriaBuilder.isTrue(article.get(Article_.isActive)));

		query
			.select(criteriaBuilder.construct(ProjectExportRow.class, project.get(Project_.name),
					article.get(Article_.title), article.get(Article_.contentJson)))
			.where(criteriaBuilder.equal(project.get(Project_.id), id),
					criteriaBuilder.equal(project.get(Project_.ownerId), ownerId),
					criteriaBuilder.isTrue(project.get(Project_.isActive)))
			.orderBy(criteriaBuilder.asc(article.get(Article_.createdAt)),
					criteriaBuilder.asc(article.get(Article_.id)));

		return entityManager.createQuery(query).getResultList();
	}

}
