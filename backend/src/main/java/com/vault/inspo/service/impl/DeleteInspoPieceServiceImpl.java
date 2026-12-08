package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.DeleteInspoPieceService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Soft deletes a piece; it drops out of every article's graph. */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteInspoPieceServiceImpl implements DeleteInspoPieceService {

	private final InspoPieceDao inspoPieceDao;

	private final CurrentUserService currentUserService;

	private final MessageResolver messageResolver;

	@Override
	@Transactional
	public ResponseEntityDto deleteInspoPiece(Long id) {
		log.info("deleteInspoPiece: execution started");

		User currentUser = currentUserService.getCurrentUser();
		InspoPiece piece = inspoPieceDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_PIECE_NOT_FOUND));
		piece.deactivate();
		inspoPieceDao.save(piece);

		String message = messageResolver.resolve(InspoMessageConstant.INSPO_SUCCESS_PIECE_DELETED);

		log.info("deleteInspoPiece: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
