package com.vault.inspo.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateInspoLinkResponseDto {

	private final Long articleId;

	private final Long pieceId;

}
