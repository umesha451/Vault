import { StateCreator } from "zustand";

import { SidePanelView } from "~community/workspace/enums/SidePanelView";

export interface LayoutSlice {
  isNavCollapsed: boolean;
  isFocusMode: boolean;
  isSidePanelOpen: boolean;
  sidePanelView: SidePanelView;
  isHighlightOn: boolean;
  isCommentsOn: boolean;
  toggleNav: () => void;
  setFocusMode: (isFocusMode: boolean) => void;
  setSidePanelOpen: (isOpen: boolean) => void;
  setSidePanelView: (view: SidePanelView) => void;
  toggleHighlight: () => void;
  toggleComments: () => void;
}

export const createLayoutSlice: StateCreator<LayoutSlice> = (set) => ({
  isNavCollapsed: false,
  isFocusMode: false,
  isSidePanelOpen: true,
  sidePanelView: SidePanelView.READABILITY,
  isHighlightOn: true,
  isCommentsOn: true,
  toggleNav: () => set((state) => ({ isNavCollapsed: !state.isNavCollapsed })),
  setFocusMode: (isFocusMode) => set({ isFocusMode }),
  setSidePanelOpen: (isSidePanelOpen) => set({ isSidePanelOpen }),
  setSidePanelView: (sidePanelView) => set({ sidePanelView }),
  toggleHighlight: () =>
    set((state) => ({ isHighlightOn: !state.isHighlightOn })),
  toggleComments: () => set((state) => ({ isCommentsOn: !state.isCommentsOn }))
});
