package com.vault.article.model;

import com.vault.article.type.ArticleFont;
import com.vault.project.model.Project;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Article domain")
class ArticleTest {

	private final Project project = Project.create(1L, "Essays");

	@Test
	@DisplayName("createIn starts untitled when no title is given")
	void createInStartsUntitled() {
		Article article = Article.createIn(project, null);

		assertThat(article.getProject()).isSameAs(project);
		assertThat(article.getTitle()).isEmpty();
		assertThat(article.getContentJson()).isNull();
		assertThat(article.getIsActive()).isTrue();
	}

	@Test
	@DisplayName("update changes only the fields that are given")
	void updateIsPartial() {
		Article article = Article.createIn(project, " Draft ");

		article.update(null, "{\"type\":\"doc\"}", null);
		assertThat(article.getTitle()).isEqualTo("Draft");
		assertThat(article.getContentJson()).isEqualTo("{\"type\":\"doc\"}");

		article.update("Final", null, null);
		assertThat(article.getTitle()).isEqualTo("Final");
		assertThat(article.getContentJson()).isEqualTo("{\"type\":\"doc\"}");
		assertThat(article.getFont()).isEqualTo(ArticleFont.SERIF);

		article.update(null, null, ArticleFont.SANS);
		assertThat(article.getFont()).isEqualTo(ArticleFont.SANS);
		assertThat(article.getTitle()).isEqualTo("Final");
	}

	@Test
	@DisplayName("deactivate soft deletes")
	void deactivate() {
		Article article = Article.createIn(project, null);

		article.deactivate();

		assertThat(article.getIsActive()).isFalse();
	}

}
