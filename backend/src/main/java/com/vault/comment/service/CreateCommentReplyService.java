package com.vault.comment.service;

import com.vault.comment.payload.request.CreateCommentReplyRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;

public interface CreateCommentReplyService {

	ResponseEntityDto createCommentReply(Long commentId, CreateCommentReplyRequestDto requestDto);

}
