import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { AcknowledgementResponse } from "~community/common/types/CommonTypes";
import authFetch from "~community/common/utils/axiosInterceptor";
import { userEndpoints } from "~community/user/api/utils/ApiEndpoints";
import { userQueryKeys } from "~community/user/api/utils/QueryKeys";
import {
  CurrentUser,
  CurrentUserResponse,
  DeleteCurrentUserPayload
} from "~community/user/types/UserTypes";

const getCurrentUser = async (): Promise<CurrentUser> => {
  const response = await authFetch.get<CurrentUserResponse>(
    userEndpoints.GET_CURRENT_USER
  );
  return response.data.results[0];
};

export const useGetCurrentUser = (): UseQueryResult<CurrentUser> =>
  useQuery({
    queryKey: userQueryKeys.CURRENT_USER,
    queryFn: getCurrentUser,
    refetchOnWindowFocus: false
  });

const deleteCurrentUser = async (
  payload: DeleteCurrentUserPayload
): Promise<AcknowledgementResponse> => {
  const response = await authFetch.delete<AcknowledgementResponse>(
    userEndpoints.DELETE_CURRENT_USER,
    { data: payload }
  );
  return response.data;
};

/** Deletes the account and all its data; the server also ends the session. */
export const useDeleteCurrentUser = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<
  AcknowledgementResponse,
  AxiosError,
  DeleteCurrentUserPayload
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCurrentUser,
    onSuccess: () => {
      queryClient.clear();
      onSuccess();
    },
    onError
  });
};
