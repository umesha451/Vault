package com.vault.inspo.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.inspo.payload.request.CreateInspoLinkRequestDto;

public interface CreateInspoLinkService {

	ResponseEntityDto createInspoLink(CreateInspoLinkRequestDto requestDto);

}
