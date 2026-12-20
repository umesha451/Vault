package com.vault.article.mapper;

import com.vault.article.model.Article;
import com.vault.article.payload.response.CreateArticleResponseDto;
import com.vault.article.payload.response.GetArticleResponseDto;
import com.vault.article.payload.response.UpdateArticleResponseDto;
import com.vault.common.mapper.JsonContentMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValueCheckStrategy;

@Mapper(componentModel = "spring", uses = JsonContentMapper.class,
		nullValueCheckStrategy = NullValueCheckStrategy.ALWAYS)
public interface ArticleMapper {

	@Mapping(target = "projectId", source = "project.id")
	CreateArticleResponseDto articleToCreateArticleResponseDto(Article article);

	@Mapping(target = "projectId", source = "project.id")
	GetArticleResponseDto articleToGetArticleResponseDto(Article article);

	UpdateArticleResponseDto articleToUpdateArticleResponseDto(Article article);

}
