package com.vault.inspo.listener;

import com.vault.common.storage.FileStorage;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.project.event.ProjectDeletingEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;

/**
 * Removes a deleted project's uploaded images. The keys are read now, while the pieces
 * still exist (hidden ones included); the files go only after the delete commits, so a
 * rolled-back delete never leaves pieces pointing at missing files.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class InspoProjectDeletionListener {

	private final InspoPieceDao inspoPieceDao;

	private final FileStorage fileStorage;

	@EventListener
	public void onProjectDeleting(ProjectDeletingEvent event) {
		List<String> fileKeys = inspoPieceDao.findAllByProject_IdAndFileKeyIsNotNull(event.projectId())
			.stream()
			.map(InspoPiece::getFileKey)
			.toList();
		if (fileKeys.isEmpty()) {
			return;
		}
		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {

			@Override
			public void afterCommit() {
				fileKeys.forEach(fileStorage::delete);
				log.info("onProjectDeleting: removed {} uploaded file(s)", fileKeys.size());
			}

		});
	}

}
