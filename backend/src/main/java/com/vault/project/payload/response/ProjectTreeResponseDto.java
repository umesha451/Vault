package com.vault.project.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class ProjectTreeResponseDto {

	private List<ProjectTreeProjectDto> projects;

	@Getter
	@Setter
	@NoArgsConstructor
	public static class ProjectTreeProjectDto {

		private Long id;

		private String name;

		private List<ProjectTreeArticleDto> articles;

	}

	@Getter
	@Setter
	@NoArgsConstructor
	public static class ProjectTreeArticleDto {

		private Long id;

		private String title;

	}

}
