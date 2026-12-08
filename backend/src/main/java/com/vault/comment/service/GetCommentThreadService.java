package com.vault.comment.service;

import com.vault.common.payload.response.ResponseEntityDto;

public interface GetCommentThreadService {

	ResponseEntityDto getCommentThread(Long id);

}
