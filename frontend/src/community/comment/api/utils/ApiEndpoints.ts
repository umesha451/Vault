import { moduleAPIPath } from "~community/common/constants/configs";

export const commentEndpoints = {
  GET_COMMENTS: moduleAPIPath.COMMENT,
  GET_COMMENT_THREAD: (id: number): string => `${moduleAPIPath.COMMENT}/${id}`,
  CREATE_COMMENT: moduleAPIPath.COMMENT,
  CREATE_COMMENT_REPLY: (id: number): string =>
    `${moduleAPIPath.COMMENT}/${id}/replies`,
  RESOLVE_COMMENT: (id: number): string =>
    `${moduleAPIPath.COMMENT}/${id}/resolve`,
  REOPEN_COMMENT: (id: number): string =>
    `${moduleAPIPath.COMMENT}/${id}/reopen`
};
