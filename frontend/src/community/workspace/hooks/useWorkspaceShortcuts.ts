import { useEffect } from "react";

import useCloseTab from "~community/workspace/hooks/useCloseTab";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import useToggleSidePanel from "~community/workspace/hooks/useToggleSidePanel";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * Global shortcuts: Ctrl+T new article, Ctrl+W close tab, Ctrl+Shift+T reopen closed tab,
 * Ctrl+Alt+B side panel. Browsers keep Ctrl+T/W/Shift+T for their own tabs in a normal
 * window; they reach the app when it runs as an installed app.
 */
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
      if (!isMod) return;

      if (event.altKey && event.code === "KeyB") {
        event.preventDefault();
        toggleSidePanel();
      } else if (event.shiftKey && event.code === "KeyT") {
        event.preventDefault();
        reopenLastClosedTab();
      } else if (!event.shiftKey && !event.altKey && event.code === "KeyT") {
        event.preventDefault();
        createNewArticle();
      } else if (!event.shiftKey && !event.altKey && event.code === "KeyW") {
        event.preventDefault();
        if (activeTabKey) closeTab(activeTabKey);
      }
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
