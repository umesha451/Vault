import { AxiosError } from "axios";
import Router from "next/router";

import authFetch, {
  handleResponseError
} from "~community/common/utils/axiosInterceptor";

jest.mock("next/router", () => ({
  __esModule: true,
  default: { replace: jest.fn(), pathname: "/", asPath: "/" }
}));

const error = (status: number, url: string, messageKey: string, extra = {}) =>
  ({
    config: { url, headers: {}, ...extra },
    response: { status, data: { results: [{ messageKey, message: "" }] } }
  }) as unknown as AxiosError;

beforeEach(() => {
  (Router.replace as jest.Mock).mockReset();
  (Router as unknown as { pathname: string }).pathname = "/";
  (Router as unknown as { asPath: string }).asPath = "/";
});

describe("handleResponseError", () => {
  it("sends a signed-out user to the sign-in page", async () => {
    await expect(
      handleResponseError(
        error(401, "/v1/projects", "AUTH_ERROR_UNAUTHENTICATED")
      )
    ).rejects.toBeTruthy();
    expect(Router.replace).toHaveBeenCalledWith({
      pathname: "/sign-in",
      query: {}
    });
  });

  it("remembers the page to return to after sign-in", async () => {
    (Router as unknown as { pathname: string }).pathname = "/clip";
    (Router as unknown as { asPath: string }).asPath = "/clip?url=x";
    await expect(
      handleResponseError(
        error(401, "/v1/users/me", "AUTH_ERROR_UNAUTHENTICATED")
      )
    ).rejects.toBeTruthy();
    expect(Router.replace).toHaveBeenCalledWith({
      pathname: "/sign-in",
      query: { next: "/clip?url=x" }
    });
  });

  it("does not redirect for a failed sign-in or on the auth pages", async () => {
    await expect(
      handleResponseError(
        error(401, "/v1/auth/sign-in", "AUTH_ERROR_INVALID_CREDENTIALS")
      )
    ).rejects.toBeTruthy();
    (Router as unknown as { pathname: string }).pathname = "/sign-up";
    await expect(
      handleResponseError(
        error(401, "/v1/users/me", "AUTH_ERROR_UNAUTHENTICATED")
      )
    ).rejects.toBeTruthy();
    expect(Router.replace).not.toHaveBeenCalled();
  });

  it("retries once when the CSRF token was missing or stale", async () => {
    const request = jest
      .spyOn(authFetch, "request")
      .mockResolvedValue({ data: "ok" });

    await expect(
      handleResponseError(error(403, "/v1/projects", "AUTH_ERROR_FORBIDDEN"))
    ).resolves.toEqual({ data: "ok" });
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({ url: "/v1/projects", isCsrfRetry: true })
    );

    request.mockClear();
    await expect(
      handleResponseError(
        error(403, "/v1/projects", "AUTH_ERROR_FORBIDDEN", {
          isCsrfRetry: true
        })
      )
    ).rejects.toBeTruthy();
    expect(request).not.toHaveBeenCalled();
  });
});
