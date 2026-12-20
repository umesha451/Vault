package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.model.InspoLink;
import com.vault.inspo.payload.request.CreateInspoLinkRequestDto;
import com.vault.inspo.payload.response.CreateInspoLinkResponseDto;
import com.vault.inspo.repository.InspoLinkDao;
import com.vault.inspo.service.CreateInspoLinkService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Links a piece to an article. Linking twice is harmless: save is an upsert on the key.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CreateInspoLinkServiceImpl implements CreateInspoLinkService {

	private final InspoLinkDao inspoLinkDao;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto createInspoLink(CreateInspoLinkRequestDto requestDto) {
		log.info("createInspoLink: execution started");

		User currentUser = currentUserService.getCurrentUser();
		if (!inspoLinkDao.isLinkable(requestDto.getArticleId(), requestDto.getPieceId(), currentUser.getId())) {
			throw new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_LINK_TARGET_NOT_FOUND);
		}
		InspoLink link = inspoLinkDao.save(InspoLink.between(requestDto.getArticleId(), requestDto.getPieceId()));
		CreateInspoLinkResponseDto response = new CreateInspoLinkResponseDto();
		response.setArticleId(link.getId().articleId());
		response.setPieceId(link.getId().pieceId());

		log.info("createInspoLink: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
