import { create } from "zustand";

import {
  SaveStatusSlice,
  createSaveStatusSlice
} from "~community/article/store/saveStatusSlice";

/** Article module UI state: autosave status per article. */
export type ArticleStore = SaveStatusSlice;

export const useArticleStore = create<ArticleStore>()((...args) => ({
  ...createSaveStatusSlice(...args)
}));
