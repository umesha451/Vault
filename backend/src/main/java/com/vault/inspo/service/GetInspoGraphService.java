package com.vault.inspo.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface GetInspoGraphService {

	ResponseEntityDto getInspoGraph(Long projectId, Long articleId);

}
