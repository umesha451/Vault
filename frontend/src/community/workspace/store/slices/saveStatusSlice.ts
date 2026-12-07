import { StateCreator } from "zustand";

import { SaveStatus } from "~community/article/enums/SaveStatus";

export interface SaveStatusSlice {
  saveStatusByArticleId: Record<number, SaveStatus>;
  setSaveStatus: (articleId: number, status: SaveStatus) => void;
}

export const createSaveStatusSlice: StateCreator<SaveStatusSlice> = (set) => ({
  saveStatusByArticleId: {},
  setSaveStatus: (articleId, status) =>
    set((state) => ({
      saveStatusByArticleId: {
        ...state.saveStatusByArticleId,
        [articleId]: status
      }
    }))
});
