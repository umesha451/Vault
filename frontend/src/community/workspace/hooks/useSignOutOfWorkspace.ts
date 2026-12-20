import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { useSignOut } from "~community/auth/api/AuthApi";
import { ROUTES } from "~community/common/constants/routes";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * Signs out, forgets this browser's open tabs, layout and local drafts (so the next person
 * on this browser cannot read them), and reloads on the sign-in page
 * so no in-memory state from this user carries over to the next one.
 */
const useSignOutOfWorkspace = () => {
  const showErrorToast = useApiErrorToast();

  return useSignOut(() => {
    useWorkspaceStore.persist.clearStorage();
    useArticleDraftStore.getState().removeAllDrafts();
    useArticleDraftStore.persist.clearStorage();
    window.location.assign(ROUTES.SIGN_IN);
  }, showErrorToast);
};

export default useSignOutOfWorkspace;
