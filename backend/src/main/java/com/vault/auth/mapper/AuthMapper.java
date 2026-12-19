package com.vault.auth.mapper;

import com.vault.auth.payload.response.SignInResponseDto;
import com.vault.auth.payload.response.SignUpResponseDto;
import com.vault.user.model.User;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface AuthMapper {

	SignUpResponseDto userToSignUpResponseDto(User user);

	SignInResponseDto userToSignInResponseDto(User user);

}
