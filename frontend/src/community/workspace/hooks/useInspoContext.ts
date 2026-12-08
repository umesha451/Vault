import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";

export interface InspoContext {
  projectId: number;
  /** The article at the centre of the graph. */
  articleId: number;
  /** The piece shown in the editor, if a piece tab is active. */
  selectedPieceId: number | null;
}

/**
 * Which graph the Inspo view shows: the active article's, or for a piece tab the graph of
 * the article it was opened from. Null when neither applies.
 */
const useInspoContext = (): InspoContext | null => {
  const activeTab = useActiveTab();
  if (!activeTab) return null;
  if (activeTab.kind === TabKind.ARTICLE) {
    return {
      projectId: activeTab.projectId,
      articleId: activeTab.id,
      selectedPieceId: null
    };
  }
  if (activeTab.articleId) {
    return {
      projectId: activeTab.projectId,
      articleId: activeTab.articleId,
      selectedPieceId: activeTab.id
    };
  }
  return null;
};

export default useInspoContext;
