package com.vault.project.model;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Project domain")
class ProjectTest {

	@Test
	@DisplayName("create trims the name and starts active")
	void createTrimsNameAndStartsActive() {
		Project project = Project.create(7L, "  Essays ");

		assertThat(project.getOwnerId()).isEqualTo(7L);
		assertThat(project.getName()).isEqualTo("Essays");
		assertThat(project.getIsActive()).isTrue();
	}

	@Test
	@DisplayName("rename trims and deactivate soft deletes")
	void renameAndDeactivate() {
		Project project = Project.create(7L, "Essays");

		project.rename(" Long reads ");
		project.deactivate();

		assertThat(project.getName()).isEqualTo("Long reads");
		assertThat(project.getIsActive()).isFalse();
	}

}
