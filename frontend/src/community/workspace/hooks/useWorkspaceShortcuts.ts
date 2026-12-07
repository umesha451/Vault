import { useEffect } from "react";

import useToggleSidePanel from "~community/workspace/hooks/useToggleSidePanel";

/** Global keyboard shortcuts. Tab shortcuts (Ctrl+T/W/Shift+T) join in phase 1. */
const useWorkspaceShortcuts = (): void => {
  const toggleSidePanel = useToggleSidePanel();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isMod = event.ctrlKey || event.metaKey;
      if (isMod && event.altKey && event.code === "KeyB") {
        event.preventDefault();
        toggleSidePanel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidePanel]);
};

export default useWorkspaceShortcuts;
