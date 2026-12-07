import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  LayoutSlice,
  createLayoutSlice
} from "~community/workspace/store/slices/layoutSlice";
import {
  ProjectNavSlice,
  createProjectNavSlice
} from "~community/workspace/store/slices/projectNavSlice";
import {
  ReadabilitySlice,
  createReadabilitySlice
} from "~community/workspace/store/slices/readabilitySlice";
import {
  SaveStatusSlice,
  createSaveStatusSlice
} from "~community/workspace/store/slices/saveStatusSlice";
import {
  TabsSlice,
  createTabsSlice
} from "~community/workspace/store/slices/tabsSlice";

/** UI state only. Server data lives in React Query, never here. */
export type WorkspaceStore = LayoutSlice &
  TabsSlice &
  ProjectNavSlice &
  SaveStatusSlice &
  ReadabilitySlice;

const WORKSPACE_STORAGE_KEY = "vault-workspace";

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (...args) => ({
      ...createLayoutSlice(...args),
      ...createTabsSlice(...args),
      ...createProjectNavSlice(...args),
      ...createSaveStatusSlice(...args),
      ...createReadabilitySlice(...args)
    }),
    {
      name: WORKSPACE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // Rehydrated on the client in WorkspaceShell, so the server render matches.
      skipHydration: true,
      partialize: (state) => ({
        isNavCollapsed: state.isNavCollapsed,
        isSidePanelOpen: state.isSidePanelOpen,
        sidePanelView: state.sidePanelView,
        isHighlightOn: state.isHighlightOn,
        isCommentsOn: state.isCommentsOn,
        tabs: state.tabs,
        activeTabKey: state.activeTabKey,
        closedTabs: state.closedTabs,
        selectedProjectId: state.selectedProjectId,
        expandedProjectIds: state.expandedProjectIds
      })
    }
  )
);
