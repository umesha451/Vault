package com.vault.comment.repository;

import com.vault.comment.model.Comment;
import com.vault.comment.payload.response.CommentListResponseDto;

import java.util.Optional;

public interface CommentRepository {

	/**
	 * Open comments in a project, on active articles and pieces, newest first, with reply
	 * counts. One query.
	 */
	CommentListResponseDto findOpenComments(Long projectId, Long ownerId);

	/**
	 * A comment whose article or piece is active, in an active project of the owner, with
	 * its replies fetched.
	 */
	Optional<Comment> findOwnedComment(Long id, Long ownerId);

}
