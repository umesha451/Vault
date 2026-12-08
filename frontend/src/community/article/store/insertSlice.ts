import { JSONContent } from "@tiptap/react";
import { StateCreator } from "zustand";

/**
 * Content waiting to be inserted at the end of an article. Whoever wants to insert queues
 * it; the article's editor applies it and clears it, so neither needs the other.
 */
export interface InsertSlice {
  pendingInsertByArticleId: Record<number, JSONContent[]>;
  queueInsert: (articleId: number, content: JSONContent[]) => void;
  clearInsert: (articleId: number) => void;
}

export const createInsertSlice: StateCreator<InsertSlice> = (set) => ({
  pendingInsertByArticleId: {},
  queueInsert: (articleId, content) =>
    set((state) => ({
      pendingInsertByArticleId: {
        ...state.pendingInsertByArticleId,
        [articleId]: state.pendingInsertByArticleId[articleId]
          ? [...state.pendingInsertByArticleId[articleId], ...content]
          : content
      }
    })),
  clearInsert: (articleId) =>
    set((state) => {
      const pending = { ...state.pendingInsertByArticleId };
      delete pending[articleId];
      return { pendingInsertByArticleId: pending };
    })
});
