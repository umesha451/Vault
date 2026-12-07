package com.vault.article.repository;

import com.vault.article.model.Article;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ArticleDao extends JpaRepository<Article, Long> {

	/** An active article, only if its project belongs to the owner. */
	Optional<Article> findByIdAndProject_OwnerIdAndIsActiveTrue(Long id, Long ownerId);

}
