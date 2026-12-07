package com.vault.project.service.impl;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.payload.response.ProjectTreeResponseDto;
import com.vault.project.repository.ProjectDao;
import com.vault.project.service.GetProjectTreeService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetProjectTreeServiceImpl implements GetProjectTreeService {

	private final ProjectDao projectDao;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getProjectTree() {
		log.info("getProjectTree: execution started");

		User currentUser = currentUserService.getCurrentUser();
		ProjectTreeResponseDto response = projectDao.findProjectTree(currentUser.getId());

		log.info("getProjectTree: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
