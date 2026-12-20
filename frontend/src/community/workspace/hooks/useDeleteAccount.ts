import { AxiosError } from "axios";

import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import {
  ACCOUNT_DELETED_PARAM,
  ROUTES
} from "~community/common/constants/routes";
import { useDeleteCurrentUser } from "~community/user/api/UserApi";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * Deletes the account, then forgets everything this browser kept for it (open tabs, layout,
 * local drafts) and reloads on the sign-in page, which confirms the deletion.
 */
const useDeleteAccount = (onError: (error: AxiosError) => void) =>
  useDeleteCurrentUser(() => {
    useWorkspaceStore.persist.clearStorage();
    useArticleDraftStore.getState().removeAllDrafts();
    useArticleDraftStore.persist.clearStorage();
    const signIn = new URL(ROUTES.SIGN_IN, window.location.origin);
    signIn.searchParams.set(ACCOUNT_DELETED_PARAM, "1");
    window.location.assign(signIn);
  }, onError);

export default useDeleteAccount;
