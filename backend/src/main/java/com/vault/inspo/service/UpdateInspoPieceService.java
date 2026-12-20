package com.vault.inspo.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.payload.request.UpdateInspoPiecePatchRequestDto;

public interface UpdateInspoPieceService {

	ResponseEntityDto updateInspoPiece(Long id, UpdateInspoPiecePatchRequestDto requestDto);

}
