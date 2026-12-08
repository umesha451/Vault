package com.vault.inspo.model;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;

/** An edge in the Inspo graph: the article uses the piece. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "inspo_link")
public class InspoLink {

	@EmbeddedId
	private InspoLinkId id;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	public static InspoLink between(Long articleId, Long pieceId) {
		InspoLink link = new InspoLink();
		link.id = new InspoLinkId(articleId, pieceId);
		return link;
	}

}
