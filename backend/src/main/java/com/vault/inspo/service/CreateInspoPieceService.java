package com.vault.inspo.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.payload.request.CreateInspoPieceRequestDto;

import java.io.IOException;

public interface CreateInspoPieceService {

	ResponseEntityDto createInspoPiece(CreateInspoPieceRequestDto requestDto) throws IOException;

}
