package com.vault.inspo.payload.request;

import com.vault.inspo.type.InspoPieceType;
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

	/** Optional when there is a source link: the server then reads the page title. */
	@Size(max = 300)
	private String title;

	/** The source's name, as returned by the link preview. */
	@Size(max = 200)
	private String siteName;

	/** Only http(s), so a stored link can never run script when rendered. */
	@Size(max = 2048)
	@Pattern(regexp = "^$|^https?://\\S+$", message = "must be an http(s) URL")
	private String sourceUrl;

	@Size(max = 20000)
	private String excerpt;

	/** The image, for IMAGE pieces. */
	private MultipartFile file;

}
