package com.vault.project.service.impl;

import com.vault.article.constant.ArticleConstants;
import com.vault.project.constant.ProjectConstants;
import com.vault.article.markdown.ArticleMarkdownWriter;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.payload.response.ExportProjectResponseDto;
import com.vault.project.repository.ProjectDao;
import com.vault.project.repository.projection.ProjectExportRow;
import com.vault.project.service.ExportProjectService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportProjectServiceImpl implements ExportProjectService {

	private final ProjectDao projectDao;

	private final ArticleMarkdownWriter articleMarkdownWriter;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional(readOnly = true)
	public ExportProjectResponseDto exportProject(Long id) throws IOException {
		log.info("exportProject: execution started");

		User currentUser = currentUserService.getCurrentUser();
		List<ProjectExportRow> rows = projectDao.findProjectExport(id, currentUser.getId());
		if (rows.isEmpty()) {
			throw new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND);
		}

		ByteArrayOutputStream bytes = new ByteArrayOutputStream();
		ZipOutputStream zip = new ZipOutputStream(bytes, StandardCharsets.UTF_8);
		Set<String> usedNames = new HashSet<>();
		for (ProjectExportRow row : rows) {
			if (row.getArticleTitle() != null) {
				zip.putNextEntry(new ZipEntry(uniqueFileName(row.getArticleTitle(), usedNames)));
				zip.write(articleMarkdownWriter.toMarkdown(row.getArticleTitle(), row.getArticleContentJson())
					.getBytes(StandardCharsets.UTF_8));
				zip.closeEntry();
			}
		}
		zip.close();

		ExportProjectResponseDto response = new ExportProjectResponseDto();
		response.setFileName(
				articleMarkdownWriter.fileNameStem(rows.getFirst().getProjectName()) + ProjectConstants.ZIP_EXTENSION);
		response.setZip(bytes.toByteArray());

		log.info("exportProject: execution ended");
		return response;
	}

	/** Two articles with the same title get "title.md" and "title-2.md". */
	private String uniqueFileName(String title, Set<String> usedNames) {
		String stem = articleMarkdownWriter.fileNameStem(title);
		String name = stem + ArticleConstants.MARKDOWN_EXTENSION;
		int copy = 2;
		while (!usedNames.add(name)) {
			name = stem + "-" + copy + ArticleConstants.MARKDOWN_EXTENSION;
			copy++;
		}
		return name;
	}

}
