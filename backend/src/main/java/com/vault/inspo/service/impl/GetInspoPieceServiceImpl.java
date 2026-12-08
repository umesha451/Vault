package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.mapper.InspoMapper;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.payload.response.GetInspoPieceResponseDto;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.GetInspoPieceService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetInspoPieceServiceImpl implements GetInspoPieceService {

	private final InspoPieceDao inspoPieceDao;

	private final InspoMapper inspoMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ResponseEntityDto getInspoPiece(Long id) {
		log.info("getInspoPiece: execution started");

		User currentUser = currentUserService.getCurrentUser();
		InspoPiece piece = inspoPieceDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_PIECE_NOT_FOUND));
		GetInspoPieceResponseDto response = inspoMapper.inspoPieceToGetInspoPieceResponseDto(piece);

		log.info("getInspoPiece: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
