package com.vault.article.mapper;

import com.vault.article.model.Article;
import com.vault.article.payload.response.CreateArticleResponseDto;
import com.vault.article.payload.response.GetArticleResponseDto;
import com.vault.article.payload.response.UpdateArticleResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ArticleMapper {

	@Mapping(target = "projectId", source = "project.id")
	CreateArticleResponseDto articleToCreateArticleResponseDto(Article article);

	/** contentJson is parsed by the service. */
	@Mapping(target = "projectId", source = "project.id")
	@Mapping(target = "contentJson", ignore = true)
	GetArticleResponseDto articleToGetArticleResponseDto(Article article);

	UpdateArticleResponseDto articleToUpdateArticleResponseDto(Article article);

}
