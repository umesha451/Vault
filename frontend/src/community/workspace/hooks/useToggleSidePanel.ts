import { useCallback } from "react";

import { ToastType } from "~community/common/enums/ToastType";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/**
 * The one side-panel toggle, shared by the toolbar button and Ctrl+Alt+B. Hiding shows an
 * Undo toast. In focus mode the panel is hidden, so the toggle leaves focus mode and shows it.
 */
const useToggleSidePanel = (): (() => void) => {
  const translateText = useTranslator("workspaceModule", "sidePanel");
  const commonText = useTranslator("commonModule", "toast");
  const { setToastMessage } = useToast();
  const isSidePanelOpen = useWorkspaceStore((state) => state.isSidePanelOpen);
  const isFocusMode = useWorkspaceStore((state) => state.isFocusMode);
  const setSidePanelOpen = useWorkspaceStore((state) => state.setSidePanelOpen);
  const setFocusMode = useWorkspaceStore((state) => state.setFocusMode);

  return useCallback(() => {
    if (isFocusMode) {
      setFocusMode(false);
      setSidePanelOpen(true);
      return;
    }
    if (!isSidePanelOpen) {
      setSidePanelOpen(true);
      return;
    }
    setSidePanelOpen(false);
    setToastMessage({
      toastType: ToastType.INFO,
      title: translateText(["hiddenToast"]),
      actionLabel: commonText(["undo"]),
      onAction: () => setSidePanelOpen(true)
    });
  }, [
    isFocusMode,
    isSidePanelOpen,
    setFocusMode,
    setSidePanelOpen,
    setToastMessage,
    translateText,
    commonText
  ]);
};

export default useToggleSidePanel;
