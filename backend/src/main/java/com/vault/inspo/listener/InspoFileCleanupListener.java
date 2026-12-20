package com.vault.inspo.listener;

import com.vault.common.storage.FileStorage;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.project.event.ProjectDeletingEvent;
import com.vault.user.event.UserDeletingEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;

/**
 * Removes the uploaded images of a deleted project, or of every project of a deleted
 * account. The keys are read now, while the pieces still exist (hidden ones included);
 * the files go only after the delete commits, so a rolled-back delete never leaves pieces
 * pointing at missing files.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class InspoFileCleanupListener {

	private final InspoPieceDao inspoPieceDao;

	private final FileStorage fileStorage;

	@EventListener
	public void onProjectDeleting(ProjectDeletingEvent event) {
		removeAfterCommit(inspoPieceDao.findAllByProject_IdAndFileKeyIsNotNull(event.projectId()));
	}

	@EventListener
	public void onUserDeleting(UserDeletingEvent event) {
		removeAfterCommit(inspoPieceDao.findAllByProject_OwnerIdAndFileKeyIsNotNull(event.userId()));
	}

	private void removeAfterCommit(List<InspoPiece> pieces) {
		List<String> fileKeys = pieces.stream().map(InspoPiece::getFileKey).toList();
		if (fileKeys.isEmpty()) {
			return;
		}
		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {

			@Override
			public void afterCommit() {
				fileKeys.forEach(fileStorage::delete);
				log.info("removeAfterCommit: removed {} uploaded file(s)", fileKeys.size());
			}

		});
	}

}
