import { ReadabilityReport } from "~community/readability/types/ReadabilityTypes";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * Readability report of the article in the active tab, or null when no article is open
 * or its editor has not reported yet. Used by the panel, its tab and the status bar.
 */
const useActiveReadabilityReport = (): ReadabilityReport | null => {
  const activeTab = useActiveTab();
  const report = useWorkspaceStore((state) =>
    activeTab && activeTab.kind === TabKind.ARTICLE
      ? state.readabilityByArticleId[activeTab.id]
      : null
  );
  return report ? report : null;
};

export default useActiveReadabilityReport;
