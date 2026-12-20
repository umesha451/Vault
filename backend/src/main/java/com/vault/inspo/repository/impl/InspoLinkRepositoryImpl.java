package com.vault.inspo.repository.impl;

import com.vault.article.model.Article;
import com.vault.article.model.Article_;
import com.vault.inspo.model.InspoLink;
import com.vault.inspo.model.InspoLinkId_;
import com.vault.inspo.model.InspoLink_;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.model.InspoPiece_;
import com.vault.inspo.repository.InspoLinkRepository;
import com.vault.project.model.Project;
import com.vault.project.model.Project_;
import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaDelete;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Root;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class InspoLinkRepositoryImpl implements InspoLinkRepository {

	private final EntityManager entityManager;

	@Override
	public boolean isLinkable(Long articleId, Long pieceId, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Long> query = criteriaBuilder.createQuery(Long.class);
		Root<Article> article = query.from(Article.class);
		Root<InspoPiece> piece = query.from(InspoPiece.class);
		Join<Article, Project> project = article.join(Article_.project);

		query.select(criteriaBuilder.count(article))
			.where(criteriaBuilder.equal(article.get(Article_.id), articleId),
					criteriaBuilder.equal(piece.get(InspoPiece_.id), pieceId),
					criteriaBuilder.equal(piece.get(InspoPiece_.project), project),
					criteriaBuilder.isTrue(article.get(Article_.isActive)),
					criteriaBuilder.isTrue(piece.get(InspoPiece_.isActive)),
					criteriaBuilder.isTrue(project.get(Project_.isActive)),
					criteriaBuilder.equal(project.get(Project_.ownerId), ownerId));

		return entityManager.createQuery(query).getSingleResult() > 0;
	}

	@Override
	public int deleteLinksOfPiece(Long pieceId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaDelete<InspoLink> delete = criteriaBuilder.createCriteriaDelete(InspoLink.class);
		Root<InspoLink> link = delete.from(InspoLink.class);
		delete.where(criteriaBuilder.equal(link.get(InspoLink_.id).get(InspoLinkId_.pieceId), pieceId));
		return entityManager.createQuery(delete).executeUpdate();
	}

}
