package com.vault.auth.service;

import com.vault.auth.payload.request.SignUpRequestDto;
import com.vault.common.payload.response.ResponseEntityDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface SignUpService {

	ResponseEntityDto signUp(SignUpRequestDto signUpRequestDto, HttpServletRequest request,
			HttpServletResponse response);

}
