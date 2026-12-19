import { moduleAPIPath } from "~community/common/constants/configs";

export const authEndpoints = {
  SIGN_UP: `${moduleAPIPath.AUTH}/sign-up`,
  SIGN_IN: `${moduleAPIPath.AUTH}/sign-in`,
  SIGN_OUT: `${moduleAPIPath.AUTH}/sign-out`
};
