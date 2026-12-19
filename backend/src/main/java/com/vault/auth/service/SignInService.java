package com.vault.auth.service;

import com.vault.auth.payload.request.SignInRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface SignInService {

	ResponseEntityDto signIn(SignInRequestDto signInRequestDto, HttpServletRequest request,
			HttpServletResponse response);

}
