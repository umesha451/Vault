package com.vault.inspo.mapper;

import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.payload.response.CreateInspoPieceResponseDto;
import com.vault.inspo.payload.response.GetInspoPieceResponseDto;
import com.vault.inspo.payload.response.UpdateInspoPieceResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface InspoMapper {

	@Mapping(target = "projectId", source = "project.id")
	CreateInspoPieceResponseDto inspoPieceToCreateInspoPieceResponseDto(InspoPiece piece);

	@Mapping(target = "projectId", source = "project.id")
	@Mapping(target = "isImageAvailable", expression = "java(piece.hasImage())")
	GetInspoPieceResponseDto inspoPieceToGetInspoPieceResponseDto(InspoPiece piece);

	@Mapping(target = "projectId", source = "project.id")
	UpdateInspoPieceResponseDto inspoPieceToUpdateInspoPieceResponseDto(InspoPiece piece);

}
