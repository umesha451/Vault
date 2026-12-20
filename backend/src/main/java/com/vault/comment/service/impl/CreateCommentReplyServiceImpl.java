package com.vault.comment.service.impl;

import com.vault.comment.constant.CommentMessageConstant;
import com.vault.comment.mapper.CommentMapper;
import com.vault.comment.model.Comment;
import com.vault.comment.model.CommentReply;
import com.vault.comment.payload.request.CreateCommentReplyRequestDto;
import com.vault.comment.payload.response.CreateCommentReplyResponseDto;
import com.vault.comment.repository.CommentDao;
import com.vault.comment.repository.CommentReplyDao;
import com.vault.comment.service.CreateCommentReplyService;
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
public class CreateCommentReplyServiceImpl implements CreateCommentReplyService {

	private final CommentDao commentDao;

	private final CommentReplyDao commentReplyDao;

	private final CommentMapper commentMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto createCommentReply(Long commentId, CreateCommentReplyRequestDto requestDto) {
		log.info("createCommentReply: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Comment comment = commentDao.findOwnedComment(commentId, currentUser.getId());
		if (comment == null) {
			throw new EntityNotFoundException(CommentMessageConstant.COMMENT_ERROR_COMMENT_NOT_FOUND);
		}
		CommentReply reply = comment.addReply(currentUser.getId(), requestDto.getBody());

		CommentReply savedReply = commentReplyDao.saveAndFlush(reply);
		CreateCommentReplyResponseDto response = commentMapper.commentReplyToCreateCommentReplyResponseDto(savedReply);

		log.info("createCommentReply: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
