package com.vault.inspo.repository;

import com.vault.inspo.model.InspoPiece;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InspoPieceDao extends JpaRepository<InspoPiece, Long>, InspoPieceRepository {

	/** An active piece in an active project that belongs to the owner. */
	Optional<InspoPiece> findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(Long id, Long ownerId);

}
