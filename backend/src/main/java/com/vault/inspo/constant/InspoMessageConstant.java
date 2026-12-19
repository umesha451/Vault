package com.vault.inspo.constant;

import com.vault.common.constant.MessageConstant;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum InspoMessageConstant implements MessageConstant {

	INSPO_ERROR_PIECE_NOT_FOUND("api.error.inspo.piece-not-found"),
	INSPO_ERROR_SOURCE_URL_REQUIRED("api.error.inspo.source-url-required"),
	INSPO_ERROR_YOUTUBE_URL_REQUIRED("api.error.inspo.youtube-url-required"),
	INSPO_ERROR_EXCERPT_REQUIRED("api.error.inspo.excerpt-required"),
	INSPO_ERROR_IMAGE_REQUIRED("api.error.inspo.image-required"),
	INSPO_ERROR_FILE_NOT_ALLOWED("api.error.inspo.file-not-allowed"),
	INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE("api.error.inspo.unsupported-image-type"),
	INSPO_ERROR_IMAGE_NOT_FOUND("api.error.inspo.image-not-found"),
	INSPO_ERROR_LINK_TARGET_NOT_FOUND("api.error.inspo.link-target-not-found"),
	INSPO_ERROR_TITLE_REQUIRED("api.error.inspo.title-required"),
	INSPO_ERROR_URL_INVALID("api.error.inspo.url-invalid"),
	INSPO_SUCCESS_PIECE_DELETED("api.success.inspo.piece-deleted");

	private final String messageKey;

}
