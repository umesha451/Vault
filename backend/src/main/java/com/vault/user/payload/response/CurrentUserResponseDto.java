package com.vault.user.payload.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CurrentUserResponseDto {

	private Long id;

	private String name;

	private String email;

}
