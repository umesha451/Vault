import { moduleAPIPath } from "~community/common/constants/configs";

export const userEndpoints = {
  GET_CURRENT_USER: `${moduleAPIPath.USER}/me`,
  DELETE_CURRENT_USER: `${moduleAPIPath.USER}/me`
};
