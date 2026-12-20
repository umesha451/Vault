import {
  UseMutationResult,
  UseQueryResult,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { AcknowledgementResponse } from "~community/common/types/CommonTypes";
import authFetch from "~community/common/utils/axiosInterceptor";
import { inspoEndpoints } from "~community/inspo/api/utils/ApiEndpoints";
import { inspoQueryKeys } from "~community/inspo/api/utils/QueryKeys";
import {
  CreateInspoLinkPayload,
  CreateInspoLinkResponse,
  CreateInspoPiecePayload,
  CreateInspoPieceResponse,
  CreatedInspoPiece,
  GetInspoPieceResponse,
  GetLinkPreviewResponse,
  InspoGraph,
  InspoGraphParams,
  InspoGraphResponse,
  InspoPiece,
  LinkPreview,
  UpdateInspoPieceResponse,
  UpdateInspoPieceVariables,
  UpdatedInspoPiece
} from "~community/inspo/types/InspoTypes";

const getInspoGraph = async ({
  projectId,
  articleId
}: InspoGraphParams): Promise<InspoGraph> => {
  const response = await authFetch.get<InspoGraphResponse>(
    inspoEndpoints.GET_INSPO_GRAPH,
    { params: { projectId, articleId } }
  );
  return response.data.results[0];
};

/** Null params skip the request (no article to centre the graph on). */
export const useGetInspoGraph = (
  params: InspoGraphParams | null
): UseQueryResult<InspoGraph> =>
  useQuery({
    queryKey: params
      ? inspoQueryKeys.GRAPH(params.projectId, params.articleId)
      : inspoQueryKeys.GRAPHS,
    queryFn: params ? () => getInspoGraph(params) : skipToken,
    refetchOnWindowFocus: false
  });

const getInspoPiece = async (id: number): Promise<InspoPiece> => {
  const response = await authFetch.get<GetInspoPieceResponse>(
    inspoEndpoints.GET_INSPO_PIECE(id)
  );
  return response.data.results[0];
};

export const useGetInspoPiece = (id: number): UseQueryResult<InspoPiece> =>
  useQuery({
    queryKey: inspoQueryKeys.PIECE(id),
    queryFn: () => getInspoPiece(id),
    refetchOnWindowFocus: false,
    retry: false
  });

const getLinkPreview = async (url: string): Promise<LinkPreview> => {
  const response = await authFetch.get<GetLinkPreviewResponse>(
    inspoEndpoints.GET_LINK_PREVIEW,
    { params: { url } }
  );
  return response.data.results[0];
};

/** The server reads the page's title and site name. A null URL skips the request. */
export const useGetLinkPreview = (
  url: string | null
): UseQueryResult<LinkPreview> =>
  useQuery({
    queryKey: url
      ? inspoQueryKeys.LINK_PREVIEW(url)
      : inspoQueryKeys.LINK_PREVIEWS,
    queryFn: url ? () => getLinkPreview(url) : skipToken,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false
  });

/** Absolute URL of an image piece's file, for an <img src>. */
export const getInspoPieceImageUrl = (id: number): string =>
  authFetch.getUri({ url: inspoEndpoints.GET_INSPO_PIECE_IMAGE(id) });

const createInspoPiece = async (
  payload: CreateInspoPiecePayload
): Promise<CreatedInspoPiece> => {
  const formData = new FormData();
  formData.append("projectId", String(payload.projectId));
  formData.append("type", payload.type);
  formData.append("title", payload.title);
  formData.append("sourceUrl", payload.sourceUrl);
  formData.append("siteName", payload.siteName);
  formData.append("excerpt", payload.excerpt);
  if (payload.file) formData.append("file", payload.file);

  const response = await authFetch.post<CreateInspoPieceResponse>(
    inspoEndpoints.CREATE_INSPO_PIECE,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data.results[0];
};

export const useCreateInspoPiece = (
  onSuccess: (piece: CreatedInspoPiece) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<
  CreatedInspoPiece,
  AxiosError,
  CreateInspoPiecePayload
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInspoPiece,
    onSuccess: async (piece) => {
      await queryClient.invalidateQueries({ queryKey: inspoQueryKeys.GRAPHS });
      onSuccess(piece);
    },
    onError
  });
};

const createInspoLink = async (
  payload: CreateInspoLinkPayload
): Promise<CreateInspoLinkPayload> => {
  const response = await authFetch.post<CreateInspoLinkResponse>(
    inspoEndpoints.CREATE_INSPO_LINK,
    payload
  );
  return response.data.results[0];
};

export const useCreateInspoLink = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<
  CreateInspoLinkPayload,
  AxiosError,
  CreateInspoLinkPayload
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInspoLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: inspoQueryKeys.GRAPHS });
      onSuccess();
    },
    onError
  });
};

const updateInspoPiece = async ({
  id,
  projectId
}: UpdateInspoPieceVariables): Promise<UpdatedInspoPiece> => {
  const response = await authFetch.patch<UpdateInspoPieceResponse>(
    inspoEndpoints.UPDATE_INSPO_PIECE(id),
    { projectId }
  );
  return response.data.results[0];
};

/** Moves a piece to another project; the server drops its links to the old project's articles. */
export const useUpdateInspoPiece = (
  onSuccess: (piece: UpdatedInspoPiece) => void,
  onError: (error: AxiosError) => void
): UseMutationResult<
  UpdatedInspoPiece,
  AxiosError,
  UpdateInspoPieceVariables
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateInspoPiece,
    onSuccess: async (piece) => {
      await queryClient.invalidateQueries({ queryKey: inspoQueryKeys.GRAPHS });
      await queryClient.invalidateQueries({
        queryKey: inspoQueryKeys.PIECE(piece.id)
      });
      onSuccess(piece);
    },
    onError
  });
};

const deleteInspoPiece = async (
  id: number
): Promise<AcknowledgementResponse> => {
  const response = await authFetch.delete<AcknowledgementResponse>(
    inspoEndpoints.DELETE_INSPO_PIECE(id)
  );
  return response.data;
};

export const useDeleteInspoPiece = (
  onSuccess: () => void,
  onError: (error: AxiosError) => void
): UseMutationResult<AcknowledgementResponse, AxiosError, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteInspoPiece,
    onSuccess: async (_, id) => {
      await queryClient.invalidateQueries({ queryKey: inspoQueryKeys.GRAPHS });
      queryClient.removeQueries({ queryKey: inspoQueryKeys.PIECE(id) });
      onSuccess();
    },
    onError
  });
};
