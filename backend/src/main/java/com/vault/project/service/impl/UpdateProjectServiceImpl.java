package com.vault.project.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.mapper.ProjectMapper;
import com.vault.project.model.Project;
import com.vault.project.payload.request.UpdateProjectPatchRequestDto;
import com.vault.project.payload.response.UpdateProjectResponseDto;
import com.vault.project.repository.ProjectDao;
import com.vault.project.service.UpdateProjectService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UpdateProjectServiceImpl implements UpdateProjectService {

	private final ProjectDao projectDao;

	private final ProjectMapper projectMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto updateProject(Long id, UpdateProjectPatchRequestDto requestDto) {
		log.info("updateProject: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = projectDao.findByIdAndOwnerIdAndIsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));
		project.setName(requestDto.getName().strip());

		Project savedProject = projectDao.save(project);
		UpdateProjectResponseDto response = projectMapper.projectToUpdateProjectResponseDto(savedProject);

		log.info("updateProject: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
