import { moduleAPIPath } from "~community/common/constants/configs";

export const articleEndpoints = {
  CREATE_ARTICLE: moduleAPIPath.ARTICLE,
  GET_ARTICLE: (id: number): string => `${moduleAPIPath.ARTICLE}/${id}`,
  UPDATE_ARTICLE: (id: number): string => `${moduleAPIPath.ARTICLE}/${id}`,
  DELETE_ARTICLE: (id: number): string => `${moduleAPIPath.ARTICLE}/${id}`,
  EXPORT_ARTICLE: (id: number): string =>
    `${moduleAPIPath.ARTICLE}/${id}/export`
};
