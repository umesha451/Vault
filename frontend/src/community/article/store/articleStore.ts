import { create } from "zustand";

import {
  InsertSlice,
  createInsertSlice
} from "~community/article/store/insertSlice";
import {
  SaveStatusSlice,
  createSaveStatusSlice
} from "~community/article/store/saveStatusSlice";

/** Article module UI state: autosave status and queued inserts per article. */
export type ArticleStore = SaveStatusSlice & InsertSlice;

export const useArticleStore = create<ArticleStore>()((...args) => ({
  ...createSaveStatusSlice(...args),
  ...createInsertSlice(...args)
}));
