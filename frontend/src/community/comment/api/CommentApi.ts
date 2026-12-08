import {
  UseMutationResult,
  UseQueryResult,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { commentEndpoints } from "~community/comment/api/utils/ApiEndpoints";
import { commentQueryKeys } from "~community/comment/api/utils/QueryKeys";
import {
  CommentList,
  CommentListResponse,
  CommentResolution,
  CommentResolutionResponse,
  CommentThread,
  CreateCommentPayload,
  CreateCommentReplyResponse,
  CreateCommentReplyVariables,
  CreateCommentResponse,
  CreatedComment,
  CreatedCommentReply,
  GetCommentThreadResponse
} from "~community/comment/types/CommentTypes";
import authFetch from "~community/common/utils/axiosInterceptor";

const getComments = async (projectId: number): Promise<CommentList> => {
  const response = await authFetch.get<CommentListResponse>(
    commentEndpoints.GET_COMMENTS,
    { params: { projectId } }
  );
  return response.data.results[0];
};

/** Open comments of a project; a null project skips the request. */
export const useGetComments = (
  projectId: number | null
): UseQueryResult<CommentList> =>
  useQuery({
    queryKey:
      projectId !== null
        ? commentQueryKeys.LIST(projectId)
        : commentQueryKeys.ALL,
    queryFn: projectId !== null ? () => getComments(projectId) : skipToken,
    refetchOnWindowFocus: false
  });

const getCommentThread = async (id: number): Promise<CommentThread> => {
  const response = await authFetch.get<GetCommentThreadResponse>(
    commentEndpoints.GET_COMMENT_THREAD(id)
  );
  return response.data.results[0];
};

export const useGetCommentThread = (
  id: number
): UseQueryResult<CommentThread> =>
  useQuery({
    queryKey: commentQueryKeys.THREAD(id),
    queryFn: () => getCommentThread(id),
    refetchOnWindowFocus: false,
    retry: false
  });

const createComment = async (
  payload: CreateCommentPayload
): Promise<CreatedComment> => {
  const response = await authFetch.post<CreateCommentResponse>(
    commentEndpoints.CREATE_COMMENT,
    payload
  );
  return response.data.results[0];
};

export const useCreateComment = (
  onSuccess: (comment: CreatedComment) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<CreatedComment, AxiosError, CreateCommentPayload> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createComment,
    onSuccess: async (comment) => {
      await queryClient.invalidateQueries({ queryKey: commentQueryKeys.ALL });
      onSuccess(comment);
    },
    onError
  });
};

const createCommentReply = async ({
  commentId,
  body
}: CreateCommentReplyVariables): Promise<CreatedCommentReply> => {
  const response = await authFetch.post<CreateCommentReplyResponse>(
    commentEndpoints.CREATE_COMMENT_REPLY(commentId),
    { body }
  );
  return response.data.results[0];
};

export const useCreateCommentReply = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<
  CreatedCommentReply,
  AxiosError,
  CreateCommentReplyVariables
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCommentReply,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentQueryKeys.ALL });
      onSuccess();
    },
    onError
  });
};

const resolveComment = async (id: number): Promise<CommentResolution> => {
  const response = await authFetch.patch<CommentResolutionResponse>(
    commentEndpoints.RESOLVE_COMMENT(id)
  );
  return response.data.results[0];
};

export const useResolveComment = (
  onSuccess: (id: number) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<CommentResolution, AxiosError, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resolveComment,
    onSuccess: async (resolution) => {
      await queryClient.invalidateQueries({ queryKey: commentQueryKeys.ALL });
      onSuccess(resolution.id);
    },
    onError
  });
};

const reopenComment = async (id: number): Promise<CommentResolution> => {
  const response = await authFetch.patch<CommentResolutionResponse>(
    commentEndpoints.REOPEN_COMMENT(id)
  );
  return response.data.results[0];
};

export const useReopenComment = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<CommentResolution, AxiosError, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reopenComment,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentQueryKeys.ALL });
      onSuccess();
    },
    onError
  });
};
