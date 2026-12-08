package com.vault.inspo.payload.request;

import com.vault.inspo.type.InspoPieceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

/**
 * multipart/form-data fields of a new piece. Per-type rules live in
 * {@link InspoPieceType}.
 */
@Getter
@Setter
public class CreateInspoPieceRequestDto {

	@NotNull
	private Long projectId;

	@NotNull
	private InspoPieceType type;

	@NotBlank
	@Size(max = 300)
	private String title;

	/** Only http(s), so a stored link can never run script when rendered. */
	@Size(max = 2048)
	@Pattern(regexp = "^$|^https?://\\S+$", message = "must be an http(s) URL")
	private String sourceUrl;

	@Size(max = 20000)
	private String excerpt;

	/** The image, for IMAGE pieces. */
	private MultipartFile file;

}
