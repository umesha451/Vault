package com.vault.project.controller.v1;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.payload.request.CreateProjectRequestDto;
import com.vault.project.payload.request.UpdateProjectPatchRequestDto;
import com.vault.project.service.CreateProjectService;
import com.vault.project.payload.response.ExportProjectResponseDto;
import com.vault.project.service.DeleteProjectService;
import com.vault.project.service.ExportProjectService;
import com.vault.project.service.GetProjectTreeService;
import com.vault.project.service.UpdateProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/projects")
@Tag(name = "Project Controller", description = "Operations on projects")
public class ProjectController {

	private final GetProjectTreeService getProjectTreeService;

	private final CreateProjectService createProjectService;

	private final UpdateProjectService updateProjectService;

	private final DeleteProjectService deleteProjectService;

	private final ExportProjectService exportProjectService;

	@Operation(summary = "Get project tree",
			description = "Returns the current user's projects with their article titles")
	@GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> getProjectTree() {
		ResponseEntityDto response = getProjectTreeService.getProjectTree();
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Create project", description = "Creates a project owned by the current user")
	@PostMapping(produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> createProject(@Valid @RequestBody CreateProjectRequestDto requestDto) {
		ResponseEntityDto response = createProjectService.createProject(requestDto);
		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}

	@Operation(summary = "Rename project", description = "Changes a project's name")
	@PatchMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> updateProject(@PathVariable Long id,
			@Valid @RequestBody UpdateProjectPatchRequestDto requestDto) {
		ResponseEntityDto response = updateProjectService.updateProject(id, requestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Delete project",
			description = "Deletes a project with its articles, Inspo, comments and uploaded files")
	@DeleteMapping(value = "/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ResponseEntityDto> deleteProject(@PathVariable Long id) {
		ResponseEntityDto response = deleteProjectService.deleteProject(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@Operation(summary = "Export project", description = "Downloads the project's articles as a .zip of Markdown files")
	@GetMapping("/{id}/export")
	public ResponseEntity<byte[]> exportProject(@PathVariable Long id) throws IOException {
		ExportProjectResponseDto export = exportProjectService.exportProject(id);
		return ResponseEntity.ok()
			.contentType(MediaType.parseMediaType("application/zip"))
			.header(HttpHeaders.CONTENT_DISPOSITION,
					ContentDisposition.attachment().filename(export.getFileName()).build().toString())
			.body(export.getZip());
	}

}
