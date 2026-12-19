import {
  UseMutationResult,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { authEndpoints } from "~community/auth/api/utils/ApiEndpoints";
import {
  SignInFormData,
  SignUpFormData,
  SignedInUser,
  SignedInUserResponse
} from "~community/auth/types/AuthTypes";
import authFetch from "~community/common/utils/axiosInterceptor";

const signUp = async (payload: SignUpFormData): Promise<SignedInUser> => {
  const response = await authFetch.post<SignedInUserResponse>(
    authEndpoints.SIGN_UP,
    payload
  );
  return response.data.results[0];
};

const signIn = async (payload: SignInFormData): Promise<SignedInUser> => {
  const response = await authFetch.post<SignedInUserResponse>(
    authEndpoints.SIGN_IN,
    payload
  );
  return response.data.results[0];
};

const signOut = async (): Promise<void> => {
  await authFetch.post(authEndpoints.SIGN_OUT);
};

/** Cached data belongs to whoever was signed in before, so it is dropped first. */
export const useSignUp = (
  onSuccess: (user: SignedInUser) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<SignedInUser, AxiosError, SignUpFormData> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signUp,
    onSuccess: (user) => {
      queryClient.clear();
      onSuccess(user);
    },
    onError
  });
};

export const useSignIn = (
  onSuccess: (user: SignedInUser) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<SignedInUser, AxiosError, SignInFormData> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signIn,
    onSuccess: (user) => {
      queryClient.clear();
      onSuccess(user);
    },
    onError
  });
};

export const useSignOut = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<void, AxiosError, void> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      onSuccess();
    },
    onError
  });
};
