import {
  WorkspaceTab,
  getTabKey
} from "~community/workspace/store/slices/tabsSlice";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** The tab shown in the editor, or null when no tab is open. */
const useActiveTab = (): WorkspaceTab | null => {
  const activeTab = useWorkspaceStore((state) =>
    state.tabs.find((tab) => getTabKey(tab) === state.activeTabKey)
  );
  return activeTab ? activeTab : null;
};

export default useActiveTab;
