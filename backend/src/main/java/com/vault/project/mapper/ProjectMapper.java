package com.vault.project.mapper;

import com.vault.project.model.Project;
import com.vault.project.payload.response.CreateProjectResponseDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProjectMapper {

	CreateProjectResponseDto projectToCreateProjectResponseDto(Project project);

}
