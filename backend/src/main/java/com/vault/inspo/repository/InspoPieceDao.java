package com.vault.inspo.repository;

import com.vault.inspo.model.InspoPiece;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InspoPieceDao extends JpaRepository<InspoPiece, Long>, InspoPieceRepository {

	/** An active piece in an active project that belongs to the owner. */
	Optional<InspoPiece> findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(Long id, Long ownerId);

	/** Every piece of a project that has an uploaded file, hidden ones included. */
	List<InspoPiece> findAllByProject_IdAndFileKeyIsNotNull(Long projectId);

	/**
	 * Every piece of a user's projects that has an uploaded file, hidden ones included.
	 */
	List<InspoPiece> findAllByProject_OwnerIdAndFileKeyIsNotNull(Long ownerId);

}
