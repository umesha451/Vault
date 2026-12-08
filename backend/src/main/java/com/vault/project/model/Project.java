package com.vault.project.model;

import com.vault.article.model.Article;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * A user's project. State changes go through its methods (create, rename, deactivate) so
 * the rules for names and soft delete live in one place.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "project")
public class Project {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Long id;

	@Column(name = "owner_id", nullable = false)
	private Long ownerId;

	@Column(name = "name", nullable = false)
	private String name;

	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	@OneToMany(mappedBy = "project")
	private List<Article> articles = new ArrayList<>();

	public static Project create(Long ownerId, String name) {
		Project project = new Project();
		project.ownerId = ownerId;
		project.rename(name);
		return project;
	}

	public void rename(String name) {
		this.name = name.strip();
	}

	/**
	 * Soft delete. Its articles become unreachable, since lookups require an active
	 * project.
	 */
	public void deactivate() {
		this.isActive = false;
	}

}
