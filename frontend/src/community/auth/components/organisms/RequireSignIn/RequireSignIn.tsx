import { FC, ReactNode } from "react";

import LoadingState from "~community/common/components/atoms/LoadingState/LoadingState";
import { useGetCurrentUser } from "~community/user/api/UserApi";

interface Props {
  children: ReactNode;
}

/**
 * Renders its children only for a signed-in user. Without a session the current-user call
 * gets a 401 and the API client moves the browser to the sign-in page.
 */
const RequireSignIn: FC<Props> = ({ children }) => {
  const { isSuccess } = useGetCurrentUser();

  if (!isSuccess) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <LoadingState />
      </main>
    );
  }

  return <>{children}</>;
};

export default RequireSignIn;
