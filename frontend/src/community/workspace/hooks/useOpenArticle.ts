import { useCallback } from "react";

import { TabKind } from "~community/workspace/enums/TabKind";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** Opens (or focuses) an article tab and makes its project the current one. */
const useOpenArticle = (): ((articleId: number, projectId: number) => void) => {
  const openTab = useWorkspaceStore((state) => state.openTab);
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const expandProject = useWorkspaceStore((state) => state.expandProject);

  return useCallback(
    (articleId, projectId) => {
      openTab({ kind: TabKind.ARTICLE, id: articleId, projectId });
      selectProject(projectId);
      expandProject(projectId);
    },
    [openTab, selectProject, expandProject]
  );
};

export default useOpenArticle;
