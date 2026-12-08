package com.vault.inspo.repository;

import com.vault.inspo.model.InspoLink;
import com.vault.inspo.model.InspoLinkId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InspoLinkDao extends JpaRepository<InspoLink, InspoLinkId>, InspoLinkRepository {

}
