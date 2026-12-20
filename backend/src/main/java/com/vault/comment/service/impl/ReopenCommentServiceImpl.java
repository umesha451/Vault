package com.vault.comment.service.impl;

import com.vault.comment.constant.CommentMessageConstant;
import com.vault.comment.mapper.CommentMapper;
import com.vault.comment.model.Comment;
import com.vault.comment.repository.CommentDao;
import com.vault.comment.service.ReopenCommentService;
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
public class ReopenCommentServiceImpl implements ReopenCommentService {

	private final CommentDao commentDao;

	private final CommentMapper commentMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto reopenComment(Long id) {
		log.info("reopenComment: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Comment comment = commentDao.findOwnedComment(id, currentUser.getId());
		if (comment == null) {
			throw new EntityNotFoundException(CommentMessageConstant.COMMENT_ERROR_COMMENT_NOT_FOUND);
		}
		comment.reopen();
		Comment savedComment = commentDao.save(comment);

		log.info("reopenComment: execution ended");
		return new ResponseEntityDto(false, commentMapper.commentToReopenCommentResponseDto(savedComment));
	}

}
