package com.vault.project.service.impl;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.mapper.ProjectMapper;
import com.vault.project.model.Project;
import com.vault.project.payload.request.CreateProjectRequestDto;
import com.vault.project.payload.response.CreateProjectResponseDto;
import com.vault.project.repository.ProjectDao;
import com.vault.project.service.CreateProjectService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CreateProjectServiceImpl implements CreateProjectService {

	private final ProjectDao projectDao;

	private final ProjectMapper projectMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto createProject(CreateProjectRequestDto requestDto) {
		log.info("createProject: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = new Project();
		project.setOwnerId(currentUser.getId());
		project.setName(requestDto.getName().strip());

		Project savedProject = projectDao.save(project);
		CreateProjectResponseDto response = projectMapper.projectToCreateProjectResponseDto(savedProject);

		log.info("createProject: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
