import { create } from "zustand";

import {
  LayoutSlice,
  createLayoutSlice
} from "~community/workspace/store/slices/layoutSlice";

/** UI state only. Server data lives in React Query, never here. */
export type WorkspaceStore = LayoutSlice;

export const useWorkspaceStore = create<WorkspaceStore>()((...args) => ({
  ...createLayoutSlice(...args)
}));
