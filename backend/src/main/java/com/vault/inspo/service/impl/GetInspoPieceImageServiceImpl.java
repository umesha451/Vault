package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.storage.FileStorage;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.payload.response.InspoPieceImageResponseDto;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.GetInspoPieceImageService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GetInspoPieceImageServiceImpl implements GetInspoPieceImageService {

	private final InspoPieceDao inspoPieceDao;

	private final FileStorage fileStorage;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public InspoPieceImageResponseDto getInspoPieceImage(Long id) {
		log.info("getInspoPieceImage: execution started");

		User currentUser = currentUserService.getCurrentUser();
		InspoPiece piece = inspoPieceDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_PIECE_NOT_FOUND));
		if (!piece.hasImage()) {
			throw new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_IMAGE_NOT_FOUND);
		}
		MediaType mediaType = MediaTypeFactory.getMediaType(piece.getFileKey())
			.orElse(MediaType.APPLICATION_OCTET_STREAM);

		InspoPieceImageResponseDto response = new InspoPieceImageResponseDto();
		response.setResource(fileStorage.load(piece.getFileKey()));
		response.setMediaType(mediaType);

		log.info("getInspoPieceImage: execution ended");
		return response;
	}

}
