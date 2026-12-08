import { FC } from "react";

import CommentsPanel from "~community/comment/components/organisms/CommentsPanel/CommentsPanel";
import { useCommentStore } from "~community/comment/store/commentStore";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useOpenArticle from "~community/workspace/hooks/useOpenArticle";
import useOpenPiece from "~community/workspace/hooks/useOpenPiece";

interface Props {
  projectId: number;
}

/** Connects the Comments list to the workspace: jump to the article thread or the piece. */
const SidePanelCommentsView: FC<Props> = ({ projectId }) => {
  const openArticle = useOpenArticle();
  const openPiece = useOpenPiece();
  const activeTab = useActiveTab();
  const setOpenThread = useCommentStore((state) => state.setOpenThread);

  return (
    <CommentsPanel
      projectId={projectId}
      onShowInArticle={(comment) => {
        if (!comment.articleId) return;
        openArticle(comment.articleId, projectId);
        setOpenThread(comment.id);
      }}
      onOpenPiece={(comment) => {
        if (!comment.pieceId) return;
        // Keep the open article as the piece's context, so "Insert" works.
        const contextArticleId =
          activeTab && activeTab.kind === TabKind.ARTICLE ? activeTab.id : null;
        openPiece(comment.pieceId, projectId, contextArticleId);
      }}
    />
  );
};

export default SidePanelCommentsView;
