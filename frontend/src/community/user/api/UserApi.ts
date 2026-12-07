import { UseQueryResult, useQuery } from "@tanstack/react-query";

import authFetch from "~community/common/utils/axiosInterceptor";
import { userEndpoints } from "~community/user/api/utils/ApiEndpoints";
import { userQueryKeys } from "~community/user/api/utils/QueryKeys";
import {
  CurrentUser,
  CurrentUserResponse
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
