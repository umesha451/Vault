package com.vault.project.payload.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A project's articles as a .zip of Markdown files, sent as a download (not JSON). */
@Getter
@Setter
@NoArgsConstructor
public class ExportProjectResponseDto {

	private String fileName;

	private byte[] zip;

}
