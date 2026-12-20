package com.vault.inspo.service.impl;

import com.vault.common.exception.ValidationException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.client.LinkPreview;
import com.vault.inspo.client.LinkPreviewClient;
import com.vault.inspo.constant.InspoConstants;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.payload.response.LinkPreviewResponseDto;
import com.vault.inspo.service.GetLinkPreviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Previews a link for the Add to Inspo form, so the writer sees and can edit the title.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GetLinkPreviewServiceImpl implements GetLinkPreviewService {

	/** Same rule as a piece's source link. */
	private final LinkPreviewClient linkPreviewClient;

	@Override
	public ResponseEntityDto getLinkPreview(String url) {
		log.info("getLinkPreview: execution started");

		String trimmedUrl = url.strip();
		if (trimmedUrl.length() > InspoConstants.MAX_URL_LENGTH
				|| !InspoConstants.HTTP_URL.matcher(trimmedUrl).matches()) {
			throw new ValidationException(InspoMessageConstant.INSPO_ERROR_URL_INVALID);
		}
		LinkPreview preview = linkPreviewClient.fetch(trimmedUrl);
		LinkPreviewResponseDto response = new LinkPreviewResponseDto();
		response.setUrl(trimmedUrl);
		response.setTitle(preview.title());
		response.setSiteName(preview.siteName());
		response.setIsFallback(preview.isFallback());

		log.info("getLinkPreview: execution ended");
		return new ResponseEntityDto(false, response);
	}

}
