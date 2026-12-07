package com.vault.project.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProjectPatchRequestDto {

	@NotBlank
	@Size(max = 120)
	private String name;

}
