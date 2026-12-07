package com.vault.project.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.model.Project;
import com.vault.project.repository.ProjectDao;
import com.vault.project.service.DeleteProjectService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Soft deletes a project. Its articles stay in the table but can no longer be read, since
 * article lookups require an active project.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteProjectServiceImpl implements DeleteProjectService {

	private final ProjectDao projectDao;

	private final CurrentUserService currentUserService;

	private final MessageSource messageSource;

	@Override
	@Transactional
	public ResponseEntityDto deleteProject(Long id) {
		log.info("deleteProject: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = projectDao.findByIdAndOwnerIdAndIsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));
		project.setIsActive(false);
		projectDao.save(project);

		String message = messageSource.getMessage(
				ProjectMessageConstant.PROJECT_SUCCESS_PROJECT_DELETED.getMessageKey(), null,
				LocaleContextHolder.getLocale());

		log.info("deleteProject: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
