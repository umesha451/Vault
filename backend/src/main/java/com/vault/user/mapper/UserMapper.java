package com.vault.user.mapper;

import com.vault.user.model.User;
import com.vault.user.payload.response.CurrentUserResponseDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

	CurrentUserResponseDto userToCurrentUserResponseDto(User user);

}
