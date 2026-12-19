package com.vault.auth.payload.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignUpResponseDto {

	private Long id;

	private String name;

	private String email;

}
