package com.vault.inspo.payload.response;

import com.vault.inspo.type.InspoPieceType;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateInspoPieceResponseDto {

	private Long id;

	private Long projectId;

	private InspoPieceType type;

	private String title;

	private String siteName;

}
