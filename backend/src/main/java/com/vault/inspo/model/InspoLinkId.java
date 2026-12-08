package com.vault.inspo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;

/** Composite key of {@link InspoLink}: an edge between an article and a piece. */
@Embeddable
public record InspoLinkId(@Column(name = "article_id") Long articleId,
		@Column(name = "piece_id") Long pieceId) implements Serializable {
}
