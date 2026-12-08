package com.vault.comment.service;

import com.vault.comment.payload.request.CreateCommentRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;

public interface CreateCommentService {

	ResponseEntityDto createComment(CreateCommentRequestDto requestDto);

}
