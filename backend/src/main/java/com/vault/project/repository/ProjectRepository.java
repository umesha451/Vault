package com.vault.project.repository;

import com.vault.project.payload.response.ProjectTreeResponseDto;

public interface ProjectRepository {

	/**
	 * Active projects of the owner with their active article titles, in creation order,
	 * read with one query.
	 */
	ProjectTreeResponseDto findProjectTree(Long ownerId);

}
