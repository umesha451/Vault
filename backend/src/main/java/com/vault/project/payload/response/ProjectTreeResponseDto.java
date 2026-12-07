package com.vault.project.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class ProjectTreeResponseDto {

	private final List<ProjectTreeProjectDto> projects;

	@Getter
	@AllArgsConstructor
	public static class ProjectTreeProjectDto {

		private final Long id;

		private final String name;

		private final List<ProjectTreeArticleDto> articles;

	}

	@Getter
	@AllArgsConstructor
	public static class ProjectTreeArticleDto {

		private final Long id;

		private final String title;

	}

}
