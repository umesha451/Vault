package com.vault.project.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.service.MessageResolver;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.event.ProjectDeletingEvent;
import com.vault.project.model.Project;
import com.vault.project.repository.ProjectDao;
import com.vault.project.service.DeleteProjectService;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Deletes a project for good: the database removes its articles, Inspo pieces, links,
 * comments and replies (ON DELETE CASCADE), and listeners of {@link ProjectDeletingEvent}
 * remove its uploaded files once the transaction commits.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DeleteProjectServiceImpl implements DeleteProjectService {

	private final ProjectDao projectDao;

	private final CurrentUserService currentUserService;

	private final MessageResolver messageResolver;

	private final ApplicationEventPublisher eventPublisher;

	@Override
	@Transactional
	public ResponseEntityDto deleteProject(Long id) {
		log.info("deleteProject: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = projectDao.findByIdAndOwnerIdAndIsActiveTrue(id, currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));
		eventPublisher.publishEvent(new ProjectDeletingEvent(project.getId()));
		projectDao.deleteProjectAndContents(project.getId(), currentUser.getId());

		String message = messageResolver.resolve(ProjectMessageConstant.PROJECT_SUCCESS_PROJECT_DELETED);

		log.info("deleteProject: execution ended");
		return new ResponseEntityDto(message, false);
	}

}
