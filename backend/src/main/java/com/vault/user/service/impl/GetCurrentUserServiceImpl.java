package com.vault.user.service.impl;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.mapper.UserMapper;
import com.vault.user.model.User;
import com.vault.user.payload.response.CurrentUserResponseDto;
import com.vault.user.service.CurrentUserService;
import com.vault.user.service.GetCurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetCurrentUserServiceImpl implements GetCurrentUserService {

	private final CurrentUserService currentUserService;

	private final UserMapper userMapper;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getCurrentUser() {
		log.info("getCurrentUser: execution started");

		User user = currentUserService.getCurrentUser();
		CurrentUserResponseDto response = userMapper.userToCurrentUserResponseDto(user);

		log.info("getCurrentUser: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
