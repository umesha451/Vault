package com.vault.user.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * The account's password, asked again so a left-open session cannot delete the account.
 */
@Getter
@Setter
public class DeleteCurrentUserRequestDto {

	@NotBlank
	private String password;

}
