package com.vault.project.service;

import com.vault.project.payload.response.ExportProjectResponseDto;

import java.io.IOException;

public interface ExportProjectService {

	ExportProjectResponseDto exportProject(Long id) throws IOException;

}
