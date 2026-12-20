import { FC, useEffect } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { inspoQueryKeys } from "~community/inspo/api/utils/QueryKeys";
import { INSPO_CHANGE_CHANNEL } from "~community/inspo/constants/inspoConstants";
import EditorPane from "~community/workspace/components/organisms/EditorPane/EditorPane";
import LeftNav from "~community/workspace/components/organisms/LeftNav/LeftNav";
import SidePanel from "~community/workspace/components/organisms/SidePanel/SidePanel";
import useWorkspaceShortcuts from "~community/workspace/hooks/useWorkspaceShortcuts";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** B2 layout: left nav · editor · side panel. Focus mode hides both sidebars. */
const WorkspaceShell: FC = () => {
  const isFocusMode = useWorkspaceStore((state) => state.isFocusMode);
  const isSidePanelOpen = useWorkspaceStore((state) => state.isSidePanelOpen);
  const queryClient = useQueryClient();
  useWorkspaceShortcuts();

  // A piece saved with the bookmarklet (another window) shows up in the open graph.
  useEffect(() => {
    const channel = new BroadcastChannel(INSPO_CHANGE_CHANNEL);
    channel.onmessage = () =>
      queryClient.invalidateQueries({ queryKey: inspoQueryKeys.ALL });
    return () => channel.close();
  }, [queryClient]);

  // Restore unsaved drafts, then open tabs and layout from the last visit (client only).
  // Drafts first, so they are there when the editors open.
  useEffect(() => {
    useArticleDraftStore.persist.rehydrate();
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
