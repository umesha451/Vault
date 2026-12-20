import { FC, ReactNode, useEffect } from "react";

import Router from "next/router";

import { getReturnPath } from "~community/auth/utils/validations";
import { RETURN_PATH_PARAM } from "~community/common/constants/routes";
import { useGetCurrentUser } from "~community/user/api/UserApi";

interface Props {
  children: ReactNode;
}

/**
 * Sign-in and sign-up pages send an already signed-in user on: to the page that sent them
 * here, else the workspace. The
 * current-user call also gives a new visitor the CSRF cookie before they submit.
 */
const RedirectIfSignedIn: FC<Props> = ({ children }) => {
  const { isSuccess } = useGetCurrentUser();

  useEffect(() => {
    if (isSuccess)
      Router.replace(getReturnPath(Router.query[RETURN_PATH_PARAM]));
  }, [isSuccess]);

  return <>{children}</>;
};

export default RedirectIfSignedIn;
