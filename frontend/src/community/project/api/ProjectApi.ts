import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import {
  AcknowledgementResponse,
  DownloadedFile
} from "~community/common/types/CommonTypes";
import authFetch from "~community/common/utils/axiosInterceptor";
import {
  saveDownloadedFile,
  toDownloadedFile
} from "~community/common/utils/fileDownload";
import { projectEndpoints } from "~community/project/api/utils/ApiEndpoints";
import { projectQueryKeys } from "~community/project/api/utils/QueryKeys";
import {
  CreateProjectPayload,
  CreateProjectResponse,
  CreatedProject,
  ProjectTree,
  ProjectTreeResponse,
  UpdateProjectResponse,
  UpdateProjectVariables,
  UpdatedProject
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

const updateProject = async ({
  id,
  payload
}: UpdateProjectVariables): Promise<UpdatedProject> => {
  const response = await authFetch.patch<UpdateProjectResponse>(
    projectEndpoints.UPDATE_PROJECT(id),
    payload
  );
  return response.data.results[0];
};

export const useUpdateProject = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<UpdatedProject, AxiosError, UpdateProjectVariables> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      onSuccess();
    },
    onError
  });
};

const deleteProject = async (id: number): Promise<AcknowledgementResponse> => {
  const response = await authFetch.delete<AcknowledgementResponse>(
    projectEndpoints.DELETE_PROJECT(id)
  );
  return response.data;
};

export const useDeleteProject = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<AcknowledgementResponse, AxiosError, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      queryClient.removeQueries({ queryKey: articleQueryKeys.ALL });
      onSuccess();
    },
    onError
  });
};

const exportProject = async (id: number): Promise<DownloadedFile> => {
  const response = await authFetch.get<Blob>(
    projectEndpoints.EXPORT_PROJECT(id),
    {
      responseType: "blob"
    }
  );
  return toDownloadedFile(response);
};

/** Downloads the project's articles as a .zip of Markdown files; the browser saves the file. */
export const useExportProject = (
  onError: (error: AxiosError) => void
): UseMutationResult<DownloadedFile, AxiosError, number> =>
  useMutation({
    mutationFn: exportProject,
    onSuccess: saveDownloadedFile,
    onError
  });
