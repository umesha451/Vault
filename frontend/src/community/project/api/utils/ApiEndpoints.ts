import { moduleAPIPath } from "~community/common/constants/configs";

export const projectEndpoints = {
  GET_PROJECT_TREE: moduleAPIPath.PROJECT,
  CREATE_PROJECT: moduleAPIPath.PROJECT,
  UPDATE_PROJECT: (id: number): string => `${moduleAPIPath.PROJECT}/${id}`,
  DELETE_PROJECT: (id: number): string => `${moduleAPIPath.PROJECT}/${id}`,
  EXPORT_PROJECT: (id: number): string =>
    `${moduleAPIPath.PROJECT}/${id}/export`
};
