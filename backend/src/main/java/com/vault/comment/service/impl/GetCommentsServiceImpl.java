package com.vault.comment.service.impl;

import com.vault.comment.payload.response.CommentListResponseDto;
import com.vault.comment.repository.CommentDao;
import com.vault.comment.service.GetCommentsService;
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
public class GetCommentsServiceImpl implements GetCommentsService {

	private final CommentDao commentDao;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getComments(Long projectId) {
		log.info("getComments: execution started");

		User currentUser = currentUserService.getCurrentUser();
		CommentListResponseDto response = commentDao.findOpenComments(projectId, currentUser.getId());

		log.info("getComments: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
