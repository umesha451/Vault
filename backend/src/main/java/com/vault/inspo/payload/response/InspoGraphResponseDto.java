package com.vault.inspo.payload.response;

import com.vault.inspo.type.InspoPieceType;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/** Pieces for the Inspo graph. Linked pieces connect to the article hub. */
@Getter
@Setter
@NoArgsConstructor
public class InspoGraphResponseDto {

	private List<InspoGraphNodeDto> nodes;

	@Getter
	@Setter
	@NoArgsConstructor
	public static class InspoGraphNodeDto {

		private Long id;

		private InspoPieceType type;

		private String title;

		private Boolean isLinked;

	}

}
