package com.vault.article.model;

import com.vault.article.type.ArticleFont;
import com.vault.project.model.Project;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;

/** An article in a project. Changed only through its methods. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "article")
public class Article {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Column(name = "title", nullable = false)
	private String title = "";

	/** TipTap document as a JSON string. Stored as jsonb. */
	@JdbcTypeCode(SqlTypes.JSON)
	@Column(name = "content_json")
	private String contentJson;

	@Enumerated(EnumType.STRING)
	@Column(name = "font", nullable = false)
	private ArticleFont font = ArticleFont.SERIF;

	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at", nullable = false)
	private OffsetDateTime updatedAt;

	/** A new article in the project, untitled unless a title is given. */
	public static Article createIn(Project project, String title) {
		Article article = new Article();
		article.project = project;
		article.update(title, null, null);
		return article;
	}

	/** Partial update used by autosave: a null argument leaves that field unchanged. */
	public void update(String title, String contentJson, ArticleFont font) {
		if (title != null) {
			this.title = title.strip();
		}
		if (contentJson != null) {
			this.contentJson = contentJson;
		}
		if (font != null) {
			this.font = font;
		}
	}

	public void deactivate() {
		this.isActive = false;
	}

}
