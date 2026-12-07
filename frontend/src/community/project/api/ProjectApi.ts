import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import authFetch from "~community/common/utils/axiosInterceptor";
import { projectEndpoints } from "~community/project/api/utils/ApiEndpoints";
import { projectQueryKeys } from "~community/project/api/utils/QueryKeys";
import {
  CreateProjectPayload,
  CreateProjectResponse,
  CreatedProject,
  ProjectTree,
  ProjectTreeResponse
} from "~community/project/types/ProjectTypes";

const getProjectTree = async (): Promise<ProjectTree> => {
  const response = await authFetch.get<ProjectTreeResponse>(
    projectEndpoints.GET_PROJECT_TREE
  );
  return response.data.results[0];
};

export const useGetProjectTree = (): UseQueryResult<ProjectTree> =>
  useQuery({
    queryKey: projectQueryKeys.TREE,
    queryFn: getProjectTree,
    refetchOnWindowFocus: false
  });

const createProject = async (
  payload: CreateProjectPayload
): Promise<CreatedProject> => {
  const response = await authFetch.post<CreateProjectResponse>(
    projectEndpoints.CREATE_PROJECT,
    payload
  );
  return response.data.results[0];
};

export const useCreateProject = (
  onSuccess: (project: CreatedProject) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<CreatedProject, AxiosError, CreateProjectPayload> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: async (project) => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      onSuccess(project);
    },
    onError
  });
};
