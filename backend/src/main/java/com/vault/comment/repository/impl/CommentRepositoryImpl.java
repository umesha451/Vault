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
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class CommentRepositoryImpl implements CommentRepository {

	private static final String ID = "id";

	private static final String QUOTE = "quote";

	private static final String BODY = "body";

	private static final String AUTHOR_ID = "authorId";

	private static final String CREATED_AT = "createdAt";

	private static final String ARTICLE_ID = "articleId";

	private static final String ARTICLE_TITLE = "articleTitle";

	private static final String PIECE_ID = "pieceId";

	private static final String PIECE_TITLE = "pieceTitle";

	private static final String REPLY_COUNT = "replyCount";

	private final EntityManager entityManager;

	@Override
	public CommentListResponseDto findOpenComments(Long projectId, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Tuple> query = criteriaBuilder.createTupleQuery();
		Root<Comment> comment = query.from(Comment.class);
		Join<Comment, Article> article = comment.join(Comment_.article, JoinType.LEFT);
		Join<Comment, InspoPiece> piece = comment.join(Comment_.piece, JoinType.LEFT);
		Join<Article, Project> articleProject = article.join(Article_.project, JoinType.LEFT);
		Join<InspoPiece, Project> pieceProject = piece.join(InspoPiece_.project, JoinType.LEFT);

		Subquery<Long> replyCount = query.subquery(Long.class);
		Root<CommentReply> reply = replyCount.from(CommentReply.class);
		replyCount.select(criteriaBuilder.count(reply))
			.where(criteriaBuilder.equal(reply.get(CommentReply_.comment), comment));

		Predicate articleOwned = criteriaBuilder.and(criteriaBuilder.isTrue(article.get(Article_.isActive)),
				criteriaBuilder.isTrue(articleProject.get(Project_.isActive)),
				criteriaBuilder.equal(articleProject.get(Project_.ownerId), ownerId),
				criteriaBuilder.equal(articleProject.get(Project_.id), projectId));
		Predicate pieceOwned = criteriaBuilder.and(criteriaBuilder.isTrue(piece.get(InspoPiece_.isActive)),
				criteriaBuilder.isTrue(pieceProject.get(Project_.isActive)),
				criteriaBuilder.equal(pieceProject.get(Project_.ownerId), ownerId),
				criteriaBuilder.equal(pieceProject.get(Project_.id), projectId));

		query
			.multiselect(comment.get(Comment_.id).alias(ID), comment.get(Comment_.quote).alias(QUOTE),
					comment.get(Comment_.body).alias(BODY), comment.get(Comment_.authorId).alias(AUTHOR_ID),
					comment.get(Comment_.createdAt).alias(CREATED_AT), article.get(Article_.id).alias(ARTICLE_ID),
					article.get(Article_.title).alias(ARTICLE_TITLE), piece.get(InspoPiece_.id).alias(PIECE_ID),
					piece.get(InspoPiece_.title).alias(PIECE_TITLE), replyCount.alias(REPLY_COUNT))
			.where(criteriaBuilder.isFalse(comment.get(Comment_.isResolved)),
					criteriaBuilder.or(articleOwned, pieceOwned))
			.orderBy(criteriaBuilder.desc(comment.get(Comment_.createdAt)),
					criteriaBuilder.desc(comment.get(Comment_.id)));

		List<CommentListItemDto> comments = new ArrayList<>();
		for (Tuple row : entityManager.createQuery(query).getResultList()) {
			Long articleId = row.get(ARTICLE_ID, Long.class);
			CommentListItemDto item = new CommentListItemDto();
			item.setId(row.get(ID, Long.class));
			item.setTarget(articleId != null ? CommentTarget.ARTICLE : CommentTarget.PIECE);
			item.setArticleId(articleId);
			item.setPieceId(row.get(PIECE_ID, Long.class));
			item.setTargetTitle(
					articleId != null ? row.get(ARTICLE_TITLE, String.class) : row.get(PIECE_TITLE, String.class));
			item.setQuote(row.get(QUOTE, String.class));
			item.setBody(row.get(BODY, String.class));
			item.setAuthorId(row.get(AUTHOR_ID, Long.class));
			item.setReplyCount(row.get(REPLY_COUNT, Long.class));
			item.setCreatedAt(row.get(CREATED_AT, OffsetDateTime.class));
			comments.add(item);
		}
		CommentListResponseDto response = new CommentListResponseDto();
		response.setComments(comments);
		return response;
	}

	@Override
	public Comment findOwnedComment(Long id, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Comment> query = criteriaBuilder.createQuery(Comment.class);
		Root<Comment> comment = query.from(Comment.class);
		comment.fetch(Comment_.replies, JoinType.LEFT);
		Join<Comment, Article> article = comment.join(Comment_.article, JoinType.LEFT);
		Join<Comment, InspoPiece> piece = comment.join(Comment_.piece, JoinType.LEFT);
		Join<Article, Project> articleProject = article.join(Article_.project, JoinType.LEFT);
		Join<InspoPiece, Project> pieceProject = piece.join(InspoPiece_.project, JoinType.LEFT);

		Predicate articleOwned = criteriaBuilder.and(criteriaBuilder.isTrue(article.get(Article_.isActive)),
				criteriaBuilder.isTrue(articleProject.get(Project_.isActive)),
				criteriaBuilder.equal(articleProject.get(Project_.ownerId), ownerId));
		Predicate pieceOwned = criteriaBuilder.and(criteriaBuilder.isTrue(piece.get(InspoPiece_.isActive)),
				criteriaBuilder.isTrue(pieceProject.get(Project_.isActive)),
				criteriaBuilder.equal(pieceProject.get(Project_.ownerId), ownerId));

		query.select(comment)
			.distinct(true)
			.where(criteriaBuilder.equal(comment.get(Comment_.id), id), criteriaBuilder.or(articleOwned, pieceOwned));

		List<Comment> comments = entityManager.createQuery(query).getResultList();
		return comments.isEmpty() ? null : comments.getFirst();
	}

}
