package com.vault.inspo.payload.response;

import com.vault.inspo.type.InspoPieceType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

/** Pieces for the Inspo graph. Linked pieces connect to the article hub. */
@Getter
@AllArgsConstructor
public class InspoGraphResponseDto {

	private final List<InspoGraphNodeDto> nodes;

	@Getter
	@AllArgsConstructor
	public static class InspoGraphNodeDto {

		private final Long id;

		private final InspoPieceType type;

		private final String title;

		private final Boolean isLinked;

	}

}
