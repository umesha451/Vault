package com.vault.inspo.service.impl;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.payload.response.InspoGraphResponseDto;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.GetInspoGraphService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetInspoGraphServiceImpl implements GetInspoGraphService {

	private final InspoPieceDao inspoPieceDao;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getInspoGraph(Long projectId, Long articleId) {
		log.info("getInspoGraph: execution started");

		User currentUser = currentUserService.getCurrentUser();
		InspoGraphResponseDto response = inspoPieceDao.findInspoGraph(projectId, articleId, currentUser.getId());

		log.info("getInspoGraph: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
