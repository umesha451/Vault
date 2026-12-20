import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Router from "next/router";

import { moduleAPIPath } from "~community/common/constants/configs";
import { AUTH_ERROR_FORBIDDEN } from "~community/common/constants/errorMessageKeys";
import {
  PUBLIC_ROUTES,
  RETURN_PATH_PARAM,
  ROUTES
} from "~community/common/constants/routes";
import { getMessageKey } from "~community/common/utils/apiErrors";

/**
 * The only HTTP client the app uses. Requests go to the app's own origin (Next.js proxies
 * /v1/* to the API), so the browser sends the session cookie, and axios copies the
 * XSRF-TOKEN cookie into the X-XSRF-TOKEN header on every same-origin request.
 */
const authFetch = axios.create({
  headers: { "Content-Type": "application/json" },
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN"
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  isCsrfRetry?: boolean;
}

const isAuthEndpoint = (url: string | null): boolean =>
  Boolean(url && url.startsWith(moduleAPIPath.AUTH));

/**
 * - 403 for a missing/stale CSRF token: the refusal itself sets a fresh XSRF-TOKEN cookie,
 *   so the request is retried once.
 * - 401 outside sign-in/sign-up: the session is gone, so go to the sign-in page, which
 *   returns to the current page afterwards.
 */
export const handleResponseError = (error: AxiosError): Promise<unknown> => {
  const config = error.config as RetriableConfig | null;
  const status = error.response ? error.response.status : null;

  if (
    status === 403 &&
    config &&
    !config.isCsrfRetry &&
    getMessageKey(error) === AUTH_ERROR_FORBIDDEN
  ) {
    return authFetch.request({
      ...config,
      isCsrfRetry: true
    } as RetriableConfig);
  }

  if (
    status === 401 &&
    !isAuthEndpoint(config ? (config.url as string) : null) &&
    !PUBLIC_ROUTES.includes(Router.pathname)
  ) {
    Router.replace({
      pathname: ROUTES.SIGN_IN,
      query:
        Router.asPath === ROUTES.HOME
          ? {}
          : { [RETURN_PATH_PARAM]: Router.asPath }
    });
  }

  return Promise.reject(error);
};

authFetch.interceptors.response.use(
  (response) => response,
  handleResponseError
);

export default authFetch;
