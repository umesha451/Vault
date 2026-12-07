package com.vault.project.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.payload.request.CreateProjectRequestDto;

public interface CreateProjectService {

	ResponseEntityDto createProject(CreateProjectRequestDto requestDto);

}
