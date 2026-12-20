package com.vault.project.repository;

import com.vault.project.payload.response.ProjectTreeResponseDto;
import com.vault.project.repository.projection.ProjectExportRow;

import java.util.List;

public interface ProjectRepository {

	/**
	 * Active projects of the owner with their active article titles, in creation order,
	 * read with one query.
	 */
	ProjectTreeResponseDto findProjectTree(Long ownerId);

	/**
	 * Deletes the owner's project row with one SQL statement; the database cascades to
	 * its articles, pieces, links, comments and replies. A bulk delete, so loaded
	 * articles or pieces of the project do not stop it. Returns the number of projects
	 * deleted.
	 */
	int deleteProjectAndContents(Long id, Long ownerId);

	/**
	 * The owner's active project with its active articles (title and content) in creation
	 * order, read with one query. Empty when the project is not the owner's; one row with
	 * null article fields when it has no articles.
	 */
	List<ProjectExportRow> findProjectExport(Long id, Long ownerId);

}
