import { FC, useEffect } from "react";

import EditorPane from "~community/workspace/components/organisms/EditorPane/EditorPane";
import LeftNav from "~community/workspace/components/organisms/LeftNav/LeftNav";
import SidePanel from "~community/workspace/components/organisms/SidePanel/SidePanel";
import useWorkspaceShortcuts from "~community/workspace/hooks/useWorkspaceShortcuts";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** B2 layout: left nav · editor · side panel. Focus mode hides both sidebars. */
const WorkspaceShell: FC = () => {
  const isFocusMode = useWorkspaceStore((state) => state.isFocusMode);
  const isSidePanelOpen = useWorkspaceStore((state) => state.isSidePanelOpen);
  useWorkspaceShortcuts();

  // Restore open tabs and layout from the last visit (client only).
  useEffect(() => {
    useWorkspaceStore.persist.rehydrate();
  }, []);

  return (
    <div className="relative flex h-screen overflow-hidden bg-bg text-text max-wide:h-auto max-wide:flex-wrap">
      {!isFocusMode && <LeftNav />}
      <EditorPane />
      {!isFocusMode && isSidePanelOpen && <SidePanel />}
    </div>
  );
};

export default WorkspaceShell;
