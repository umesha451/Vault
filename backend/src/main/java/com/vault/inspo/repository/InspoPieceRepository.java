package com.vault.inspo.repository;

import com.vault.inspo.payload.response.InspoGraphResponseDto;

public interface InspoPieceRepository {

	/**
	 * The project's active pieces, each flagged when linked to the article, read with one
	 * query. Empty when the project is not the owner's.
	 */
	InspoGraphResponseDto findInspoGraph(Long projectId, Long articleId, Long ownerId);

}
