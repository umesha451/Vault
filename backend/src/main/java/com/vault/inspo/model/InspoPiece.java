package com.vault.inspo.model;

import com.vault.inspo.type.InspoPieceType;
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

import java.time.OffsetDateTime;

/** A piece of inspiration in a project: an excerpt, image, video or link. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "inspo_piece")
public class InspoPiece {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Enumerated(EnumType.STRING)
	@Column(name = "type", nullable = false)
	private InspoPieceType type;

	@Column(name = "title", nullable = false)
	private String title;

	@Column(name = "source_url")
	private String sourceUrl;

	/** The source's name from the link preview, shown instead of the bare host. */
	@Column(name = "site_name")
	private String siteName;

	@Column(name = "excerpt")
	private String excerpt;

	/** Key of the uploaded image in file storage, for IMAGE pieces. */
	@Column(name = "file_key")
	private String fileKey;

	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	/** A new piece. Blank optional fields are stored as null. */
	public static InspoPiece create(Project project, InspoPieceType type, String title, String sourceUrl,
			String siteName, String excerpt, String fileKey) {
		InspoPiece piece = new InspoPiece();
		piece.project = project;
		piece.type = type;
		piece.title = title.strip();
		piece.sourceUrl = blankToNull(sourceUrl);
		piece.siteName = blankToNull(siteName);
		piece.excerpt = blankToNull(excerpt);
		piece.fileKey = fileKey;
		return piece;
	}

	/** Moves the piece to another project; its graph links must be removed first. */
	public void moveTo(Project project) {
		this.project = project;
	}

	public boolean hasImage() {
		return fileKey != null;
	}

	public void deactivate() {
		this.isActive = false;
	}

	private static String blankToNull(String value) {
		return value == null || value.isBlank() ? null : value.strip();
	}

}
