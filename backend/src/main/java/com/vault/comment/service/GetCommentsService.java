package com.vault.comment.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface GetCommentsService {

	ResponseEntityDto getComments(Long projectId);

}
