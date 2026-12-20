package com.vault.comment.model;

import com.vault.article.model.Article;
import com.vault.comment.type.CommentTarget;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.type.InspoPieceType;
import com.vault.project.model.Project;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Comment domain")
class CommentTest {

	private final Project project = Project.create(1L, "Essays");

	@Test
	@DisplayName("onArticle keeps the trimmed quote and targets the article")
	void onArticle() {
		Comment comment = Comment.onArticle(1L, Article.createIn(project, null), " a passage ", " Check this ");

		assertThat(comment.getTarget()).isEqualTo(CommentTarget.ARTICLE);
		assertThat(comment.getQuote()).isEqualTo("a passage");
		assertThat(comment.getBody()).isEqualTo("Check this");
		assertThat(comment.getIsResolved()).isFalse();
	}

	@Test
	@DisplayName("onPiece targets the piece without a quote")
	void onPiece() {
		InspoPiece piece = InspoPiece.create(project, InspoPieceType.LINK, "Site", "https://example.com", null, null,
				null);
		Comment comment = Comment.onPiece(1L, piece, "Useful");

		assertThat(comment.getTarget()).isEqualTo(CommentTarget.PIECE);
		assertThat(comment.getQuote()).isNull();
	}

	@Test
	@DisplayName("addReply appends to the thread; resolve and reopen toggle")
	void repliesAndResolve() {
		Comment comment = Comment.onArticle(1L, Article.createIn(project, null), "q", "first");

		CommentReply reply = comment.addReply(2L, " second ");
		comment.resolve();
		assertThat(comment.getIsResolved()).isTrue();
		comment.reopen();

		assertThat(comment.getReplies()).containsExactly(reply);
		assertThat(reply.getBody()).isEqualTo("second");
		assertThat(reply.getComment()).isSameAs(comment);
		assertThat(comment.getIsResolved()).isFalse();
	}

}
