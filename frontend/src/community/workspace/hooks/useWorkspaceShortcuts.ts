import { useEffect } from "react";

import useCloseTab from "~community/workspace/hooks/useCloseTab";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import useToggleSidePanel from "~community/workspace/hooks/useToggleSidePanel";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

type TabAction = "NEW" | "CLOSE" | "REOPEN";

/**
 * Tab shortcuts work two ways: Alt+N / Alt+W / Alt+Shift+T everywhere, and
 * Ctrl+T / Ctrl+W / Ctrl+Shift+T when the app is installed (a normal browser window keeps
 * the Ctrl ones for its own tabs). On macOS Cmd stands in for Ctrl and Option for Alt.
 */
const getTabAction = (event: KeyboardEvent): TabAction | null => {
  const isMod = event.ctrlKey || event.metaKey;
  const isAltOnly = event.altKey && !isMod;
  const isModOnly = isMod && !event.altKey;
  if (!isAltOnly && !isModOnly) return null;

  if (event.code === "KeyT" && event.shiftKey) return "REOPEN";
  if (event.shiftKey) return null;
  if (isAltOnly && event.code === "KeyN") return "NEW";
  if (isModOnly && event.code === "KeyT") return "NEW";
  if (event.code === "KeyW") return "CLOSE";
  return null;
};

/** Global shortcuts for tabs and the side panel (Ctrl+Alt+B). */
const useWorkspaceShortcuts = (): void => {
  const toggleSidePanel = useToggleSidePanel();
  const { createNewArticle } = useNewArticle();
  const closeTab = useCloseTab();
  const activeTabKey = useWorkspaceStore((state) => state.activeTabKey);
  const reopenLastClosedTab = useWorkspaceStore(
    (state) => state.reopenLastClosedTab
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isMod = event.ctrlKey || event.metaKey;
      if (isMod && event.altKey && event.code === "KeyB") {
        event.preventDefault();
        toggleSidePanel();
        return;
      }

      const action = getTabAction(event);
      if (!action) return;
      event.preventDefault();
      if (action === "NEW") createNewArticle();
      if (action === "REOPEN") reopenLastClosedTab();
      if (action === "CLOSE" && activeTabKey) closeTab(activeTabKey);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    toggleSidePanel,
    createNewArticle,
    closeTab,
    activeTabKey,
    reopenLastClosedTab
  ]);
};

export default useWorkspaceShortcuts;
