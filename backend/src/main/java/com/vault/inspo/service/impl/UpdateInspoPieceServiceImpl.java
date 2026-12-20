package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.mapper.InspoMapper;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.payload.request.UpdateInspoPiecePatchRequestDto;
import com.vault.inspo.payload.response.UpdateInspoPieceResponseDto;
import com.vault.inspo.repository.InspoLinkDao;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.UpdateInspoPieceService;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.model.Project;
import com.vault.project.repository.ProjectDao;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Moves a piece to another project. Its comments follow (they point at the piece); its
 * graph links are to articles of the old project, so they are removed.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UpdateInspoPieceServiceImpl implements UpdateInspoPieceService {

	private final InspoPieceDao inspoPieceDao;

	private final InspoLinkDao inspoLinkDao;

	private final ProjectDao projectDao;

	private final InspoMapper inspoMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto updateInspoPiece(Long id, UpdateInspoPiecePatchRequestDto requestDto) {
		log.info("updateInspoPiece: execution started");

		User currentUser = currentUserService.getCurrentUser();
		InspoPiece piece = inspoPieceDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_PIECE_NOT_FOUND));
		Project target = projectDao.findByIdAndOwnerIdAndIsActiveTrue(requestDto.getProjectId(), currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));

		if (!target.getId().equals(piece.getProject().getId())) {
			inspoLinkDao.deleteLinksOfPiece(piece.getId());
			piece.moveTo(target);
		}
		InspoPiece savedPiece = inspoPieceDao.save(piece);
		UpdateInspoPieceResponseDto response = inspoMapper.inspoPieceToUpdateInspoPieceResponseDto(savedPiece);

		log.info("updateInspoPiece: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
