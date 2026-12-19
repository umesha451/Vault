package com.vault.inspo.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface GetLinkPreviewService {

	ResponseEntityDto getLinkPreview(String url);

}
