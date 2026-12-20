package com.vault.comment.service.impl;

import com.vault.comment.constant.CommentMessageConstant;
import com.vault.comment.mapper.CommentMapper;
import com.vault.comment.model.Comment;
import com.vault.comment.repository.CommentDao;
import com.vault.comment.service.ResolveCommentService;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResolveCommentServiceImpl implements ResolveCommentService {

	private final CommentDao commentDao;

	private final CommentMapper commentMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto resolveComment(Long id) {
		log.info("resolveComment: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Comment comment = commentDao.findOwnedComment(id, currentUser.getId());
		if (comment == null) {
			throw new EntityNotFoundException(CommentMessageConstant.COMMENT_ERROR_COMMENT_NOT_FOUND);
		}
		comment.resolve();
		Comment savedComment = commentDao.save(comment);

		log.info("resolveComment: execution ended");
		return new ResponseEntityDto(false, commentMapper.commentToResolveCommentResponseDto(savedComment));
	}

}
