package com.vault.project.repository.projection;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * One row of a project export: the project name with one of its articles. A project
 * without articles gives one row whose article fields are null.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectExportRow {

	private String projectName;

	private String articleTitle;

	private String articleContentJson;

}
