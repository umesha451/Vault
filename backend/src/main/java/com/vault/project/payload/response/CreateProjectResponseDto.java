package com.vault.project.payload.response;

import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
public class CreateProjectResponseDto {

	private Long id;

	private String name;

	private OffsetDateTime createdAt;

}
