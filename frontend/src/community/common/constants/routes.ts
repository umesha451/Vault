export const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up"
};

/** Pages a signed-out visitor may see; a 401 elsewhere sends them to sign-in. */
export const PUBLIC_ROUTES = [ROUTES.SIGN_IN, ROUTES.SIGN_UP];
