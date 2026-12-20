package com.vault.user.service;

import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.payload.request.DeleteCurrentUserRequestDto;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;

public interface DeleteCurrentUserService {

	ResponseEntityDto deleteCurrentUser(DeleteCurrentUserRequestDto requestDto, HttpServletRequest request)
			throws ServletException;

}
