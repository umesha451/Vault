package com.vault.auth.payload.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignInResponseDto {

	private Long id;

	private String name;

	private String email;

}
