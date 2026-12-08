import { useCallback } from "react";

import { TabKind } from "~community/workspace/enums/TabKind";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * Opens an Inspo piece as an editor tab, remembering the article it came from (null when
 * there is none, e.g. from the Comments list with no article open).
 */
const useOpenPiece = (): ((
  pieceId: number,
  projectId: number,
  articleId: number | null
) => void) => {
  const openTab = useWorkspaceStore((state) => state.openTab);

  return useCallback(
    (pieceId, projectId, articleId) =>
      openTab({
        kind: TabKind.PIECE,
        id: pieceId,
        projectId,
        ...(articleId !== null && { articleId })
      }),
    [openTab]
  );
};

export default useOpenPiece;
