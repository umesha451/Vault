package com.vault.inspo.repository;

public interface InspoLinkRepository {

	/**
	 * Whether the article and the piece are both active, in the same active project, and
	 * that project is the owner's. One query.
	 */
	boolean isLinkable(Long articleId, Long pieceId, Long ownerId);

	/** Removes every graph link of the piece with one statement; returns how many. */
	int deleteLinksOfPiece(Long pieceId);

}
