package com.vault.project.controller.v1;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.payload.request.CreateProjectRequestDto;
import com.vault.project.service.CreateProjectService;
import com.vault.project.service.GetProjectTreeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/projects")
@Tag(name = "Project Controller", description = "Operations on projects")
public class ProjectController {

	private final GetProjectTreeService getProjectTreeService;

	private final CreateProjectService createProjectService;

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

}
