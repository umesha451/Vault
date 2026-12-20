import { moduleAPIPath } from "~community/common/constants/configs";

export const inspoEndpoints = {
  GET_INSPO_GRAPH: `${moduleAPIPath.INSPO}/graph`,
  CREATE_INSPO_PIECE: `${moduleAPIPath.INSPO}/pieces`,
  GET_INSPO_PIECE: (id: number): string =>
    `${moduleAPIPath.INSPO}/pieces/${id}`,
  GET_INSPO_PIECE_IMAGE: (id: number): string =>
    `${moduleAPIPath.INSPO}/pieces/${id}/image`,
  UPDATE_INSPO_PIECE: (id: number): string =>
    `${moduleAPIPath.INSPO}/pieces/${id}`,
  DELETE_INSPO_PIECE: (id: number): string =>
    `${moduleAPIPath.INSPO}/pieces/${id}`,
  CREATE_INSPO_LINK: `${moduleAPIPath.INSPO}/links`,
  GET_LINK_PREVIEW: `${moduleAPIPath.INSPO}/link-preview`
};
