import {
  UseMutationResult,
  UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { articleEndpoints } from "~community/article/api/utils/ApiEndpoints";
import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import { AUTOSAVE_TIMEOUT_MS } from "~community/article/constants/articleConstants";
import {
  Article,
  CreateArticlePayload,
  CreateArticleResponse,
  CreatedArticle,
  GetArticleResponse,
  UpdateArticleResponse,
  UpdateArticleVariables,
  UpdatedArticle
} from "~community/article/types/ArticleTypes";
import {
  AcknowledgementResponse,
  DownloadedFile
} from "~community/common/types/CommonTypes";
import authFetch from "~community/common/utils/axiosInterceptor";
import {
  saveDownloadedFile,
  toDownloadedFile
} from "~community/common/utils/fileDownload";
import { projectQueryKeys } from "~community/project/api/utils/QueryKeys";

const getArticle = async (id: number): Promise<Article> => {
  const response = await authFetch.get<GetArticleResponse>(
    articleEndpoints.GET_ARTICLE(id)
  );
  return response.data.results[0];
};

export const useGetArticle = (id: number): UseQueryResult<Article> =>
  useQuery({
    queryKey: articleQueryKeys.DETAIL(id),
    queryFn: () => getArticle(id),
    refetchOnWindowFocus: false,
    retry: false
  });

const createArticle = async (
  payload: CreateArticlePayload
): Promise<CreatedArticle> => {
  const response = await authFetch.post<CreateArticleResponse>(
    articleEndpoints.CREATE_ARTICLE,
    payload
  );
  return response.data.results[0];
};

export const useCreateArticle = (
  onSuccess: (article: CreatedArticle) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<CreatedArticle, AxiosError, CreateArticlePayload> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createArticle,
    onSuccess: async (article) => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      onSuccess(article);
    },
    onError
  });
};

const updateArticle = async ({
  id,
  payload
}: UpdateArticleVariables): Promise<UpdatedArticle> => {
  const response = await authFetch.patch<UpdateArticleResponse>(
    articleEndpoints.UPDATE_ARTICLE(id),
    payload,
    { timeout: AUTOSAVE_TIMEOUT_MS }
  );
  return response.data.results[0];
};

/**
 * Autosave. The article's cached copy is patched in place instead of refetched, so the
 * open editor is not reset; the project tree is refreshed only when the title changed.
 */
export const useUpdateArticle = (
  onSuccess: (article: UpdatedArticle) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<UpdatedArticle, AxiosError, UpdateArticleVariables> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateArticle,
    // Fail fast when offline instead of pausing: useArticleAutosave keeps the text in the
    // local draft, says "Not saved", and retries on its own and when back online.
    networkMode: "always",
    onSuccess: async (updated, { id, payload }) => {
      // The font comes only from the request that changed it (in ...payload): an autosave
      // answered after a font change must not put the old font back.
      queryClient.setQueryData<Article>(
        articleQueryKeys.DETAIL(id),
        (cached) =>
          cached && {
            ...cached,
            ...payload,
            title: updated.title,
            updatedAt: updated.updatedAt
          }
      );
      if ("title" in payload) {
        await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      }
      onSuccess(updated);
    },
    onError
  });
};

const deleteArticle = async (id: number): Promise<AcknowledgementResponse> => {
  const response = await authFetch.delete<AcknowledgementResponse>(
    articleEndpoints.DELETE_ARTICLE(id)
  );
  return response.data;
};

export const useDeleteArticle = (
  onSuccess: (articleId: number) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<AcknowledgementResponse, AxiosError, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteArticle,
    onSuccess: async (_, id) => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.ALL });
      queryClient.removeQueries({ queryKey: articleQueryKeys.DETAIL(id) });
      onSuccess(id);
    },
    onError
  });
};

const exportArticle = async (id: number): Promise<DownloadedFile> => {
  const response = await authFetch.get<Blob>(
    articleEndpoints.EXPORT_ARTICLE(id),
    {
      responseType: "blob"
    }
  );
  return toDownloadedFile(response);
};

/** Downloads the article as a Markdown file; the browser saves the file. */
export const useExportArticle = (
  onError: (error: AxiosError) => void
): UseMutationResult<DownloadedFile, AxiosError, number> =>
  useMutation({
    mutationFn: exportArticle,
    onSuccess: saveDownloadedFile,
    onError
  });
