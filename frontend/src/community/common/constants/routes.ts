export const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  CLIP: "/clip",
  BOOKMARKLET: "/bookmarklet",
  ACCOUNT: "/account"
};

/** Query parameter the sign-in page returns to after signing in. */
export const RETURN_PATH_PARAM = "next";

/** Pages a signed-out visitor may see; a 401 elsewhere sends them to sign-in. */
export const PUBLIC_ROUTES = [ROUTES.SIGN_IN, ROUTES.SIGN_UP];

/** Query parameter that makes the sign-in page confirm a deleted account. */
export const ACCOUNT_DELETED_PARAM = "accountDeleted";
