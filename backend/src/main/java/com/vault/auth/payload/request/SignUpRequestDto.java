package com.vault.auth.payload.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignUpRequestDto {

	@NotBlank
	@Size(max = 120)
	private String name;

	@NotBlank
	@Email
	@Size(max = 255)
	private String email;

	/** bcrypt reads at most 72 bytes, so longer passwords are refused rather than cut. */
	@NotBlank
	@Size(min = 8, max = 72)
	private String password;

}
