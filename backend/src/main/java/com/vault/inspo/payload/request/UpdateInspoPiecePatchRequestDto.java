package com.vault.inspo.payload.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

/** Moves a piece to another of the owner's projects (FR-22). */
@Getter
@Setter
public class UpdateInspoPiecePatchRequestDto {

	@NotNull
	private Long projectId;

}
