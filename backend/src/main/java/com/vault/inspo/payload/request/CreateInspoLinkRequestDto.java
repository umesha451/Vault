package com.vault.inspo.payload.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateInspoLinkRequestDto {

	@NotNull
	private Long articleId;

	@NotNull
	private Long pieceId;

}
