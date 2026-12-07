package com.vault.project.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.payload.request.UpdateProjectPatchRequestDto;

public interface UpdateProjectService {

	ResponseEntityDto updateProject(Long id, UpdateProjectPatchRequestDto requestDto);

}
