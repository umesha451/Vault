package com.vault.project.repository;

import com.vault.project.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProjectDao extends JpaRepository<Project, Long>, ProjectRepository {

	Optional<Project> findByIdAndOwnerIdAndIsActiveTrue(Long id, Long ownerId);

}
