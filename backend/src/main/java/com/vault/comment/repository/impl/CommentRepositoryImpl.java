package com.vault.comment.repository.impl;

import com.vault.article.model.Article;
import com.vault.article.model.Article_;
import com.vault.comment.model.Comment;
import com.vault.comment.model.CommentReply;
import com.vault.comment.model.CommentReply_;
import com.vault.comment.model.Comment_;
import com.vault.comment.payload.response.CommentListResponseDto;
import com.vault.comment.payload.response.CommentListResponseDto.CommentListItemDto;
import com.vault.comment.repository.CommentRepository;
import com.vault.comment.type.CommentTarget;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.model.InspoPiece_;
import com.vault.project.model.Project;
import com.vault.project.model.Project_;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Tuple;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.From;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class CommentRepositoryImpl implements CommentRepository {

	private final EntityManager entityManager;

	@Override
	public CommentListResponseDto findOpenComments(Long projectId, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Tuple> query = criteriaBuilder.createTupleQuery();
		Root<Comment> comment = query.from(Comment.class);
		Targets targets = joinTargets(comment);

		Subquery<Long> replyCount = query.subquery(Long.class);
		Root<CommentReply> reply = replyCount.from(CommentReply.class);
		replyCount.select(criteriaBuilder.count(reply))
			.where(criteriaBuilder.equal(reply.get(CommentReply_.comment), comment));

		query
			.multiselect(comment.get(Comment_.id), comment.get(Comment_.quote), comment.get(Comment_.body),
					comment.get(Comment_.authorId), comment.get(Comment_.createdAt), targets.article().get(Article_.id),
					targets.article().get(Article_.title), targets.piece().get(InspoPiece_.id),
					targets.piece().get(InspoPiece_.title), replyCount)
			.where(criteriaBuilder.isFalse(comment.get(Comment_.resolved)),
					isOwnedTarget(criteriaBuilder, targets, ownerId),
					criteriaBuilder.or(criteriaBuilder.equal(targets.articleProject().get(Project_.id), projectId),
							criteriaBuilder.equal(targets.pieceProject().get(Project_.id), projectId)))
			.orderBy(criteriaBuilder.desc(comment.get(Comment_.createdAt)),
					criteriaBuilder.desc(comment.get(Comment_.id)));

		List<CommentListItemDto> comments = entityManager.createQuery(query)
			.getResultList()
			.stream()
			.map(this::toListItem)
			.toList();
		return new CommentListResponseDto(comments);
	}

	@Override
	public Optional<Comment> findOwnedComment(Long id, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Comment> query = criteriaBuilder.createQuery(Comment.class);
		Root<Comment> comment = query.from(Comment.class);
		comment.fetch(Comment_.replies, JoinType.LEFT);
		Targets targets = joinTargets(comment);

		query.select(comment)
			.distinct(true)
			.where(criteriaBuilder.equal(comment.get(Comment_.id), id),
					isOwnedTarget(criteriaBuilder, targets, ownerId));

		return entityManager.createQuery(query).getResultStream().findFirst();
	}

	private Targets joinTargets(From<?, Comment> comment) {
		Join<Comment, Article> article = comment.join(Comment_.article, JoinType.LEFT);
		Join<Comment, InspoPiece> piece = comment.join(Comment_.piece, JoinType.LEFT);
		Join<Article, Project> articleProject = article.join(Article_.project, JoinType.LEFT);
		Join<InspoPiece, Project> pieceProject = piece.join(InspoPiece_.project, JoinType.LEFT);
		return new Targets(article, piece, articleProject, pieceProject);
	}

	/**
	 * The target (article or piece) is active and sits in an active project of the owner.
	 */
	private Predicate isOwnedTarget(CriteriaBuilder criteriaBuilder, Targets targets, Long ownerId) {
		Predicate articleOwned = criteriaBuilder.and(criteriaBuilder.isTrue(targets.article().get(Article_.isActive)),
				criteriaBuilder.isTrue(targets.articleProject().get(Project_.isActive)),
				criteriaBuilder.equal(targets.articleProject().get(Project_.ownerId), ownerId));
		Predicate pieceOwned = criteriaBuilder.and(criteriaBuilder.isTrue(targets.piece().get(InspoPiece_.isActive)),
				criteriaBuilder.isTrue(targets.pieceProject().get(Project_.isActive)),
				criteriaBuilder.equal(targets.pieceProject().get(Project_.ownerId), ownerId));
		return criteriaBuilder.or(articleOwned, pieceOwned);
	}

	private CommentListItemDto toListItem(Tuple row) {
		Long articleId = row.get(5, Long.class);
		boolean isArticle = articleId != null;
		return new CommentListItemDto(row.get(0, Long.class), isArticle ? CommentTarget.ARTICLE : CommentTarget.PIECE,
				articleId, row.get(7, Long.class), isArticle ? row.get(6, String.class) : row.get(8, String.class),
				row.get(1, String.class), row.get(2, String.class), row.get(3, Long.class), row.get(9, Long.class),
				row.get(4, OffsetDateTime.class));
	}

	private record Targets(Join<Comment, Article> article, Join<Comment, InspoPiece> piece,
			Join<Article, Project> articleProject, Join<InspoPiece, Project> pieceProject) {
	}

}
