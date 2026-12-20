package com.vault.comment.model;

import com.vault.article.model.Article;
import com.vault.comment.type.CommentTarget;
import com.vault.inspo.model.InspoPiece;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * A comment thread on an article passage or on an Inspo piece (never both; the table has
 * a CHECK for it). Replies are added through the comment, so they are saved with it.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "comment")
public class Comment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Long id;

	@Column(name = "author_id", nullable = false)
	private Long authorId;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "article_id")
	private Article article;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "piece_id")
	private InspoPiece piece;

	/** The commented passage, for article comments. */
	@Column(name = "quote")
	private String quote;

	@Column(name = "body", nullable = false)
	private String body;

	@Column(name = "resolved", nullable = false)
	private Boolean isResolved = false;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	@OneToMany(mappedBy = "comment")
	@OrderBy("createdAt ASC, id ASC")
	private List<CommentReply> replies = new ArrayList<>();

	public static Comment onArticle(Long authorId, Article article, String quote, String body) {
		Comment comment = new Comment(authorId, body);
		comment.article = article;
		comment.quote = quote.strip();
		return comment;
	}

	public static Comment onPiece(Long authorId, InspoPiece piece, String body) {
		Comment comment = new Comment(authorId, body);
		comment.piece = piece;
		return comment;
	}

	private Comment(Long authorId, String body) {
		this.authorId = authorId;
		this.body = body.strip();
	}

	public CommentTarget getTarget() {
		return article != null ? CommentTarget.ARTICLE : CommentTarget.PIECE;
	}

	public CommentReply addReply(Long replyAuthorId, String replyBody) {
		CommentReply reply = new CommentReply(this, replyAuthorId, replyBody.strip());
		replies.add(reply);
		return reply;
	}

	public void resolve() {
		this.isResolved = true;
	}

	/** Undo of resolve. */
	public void reopen() {
		this.isResolved = false;
	}

}
