import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { ARTICLE_DRAFT_STORAGE_KEY } from "~community/article/constants/articleConstants";
import {
  ArticleDraft,
  UpdateArticlePayload
} from "~community/article/types/ArticleTypes";

export interface ArticleDraftStore {
  draftsByArticleId: Record<number, ArticleDraft>;
  /** Adds changes to the article's draft; a new draft builds on baseUpdatedAt. */
  saveDraft: (
    articleId: number,
    changes: UpdateArticlePayload,
    baseUpdatedAt: string
  ) => void;
  /** The server now has part of the draft: the rest builds on its new updatedAt. */
  rebaseDraft: (articleId: number, baseUpdatedAt: string) => void;
  removeDraft: (articleId: number) => void;
  removeAllDrafts: () => void;
}

const withoutDraft = (
  drafts: Record<number, ArticleDraft>,
  articleId: number
): Record<number, ArticleDraft> =>
  Object.fromEntries(
    Object.entries(drafts).filter(([id]) => Number(id) !== articleId)
  );

/**
 * Unsaved article edits, kept in localStorage until the server has them. Rehydrated on
 * the client in WorkspaceShell, before any editor opens.
 */
export const useArticleDraftStore = create<ArticleDraftStore>()(
  persist(
    (set) => ({
      draftsByArticleId: {},
      saveDraft: (articleId, changes, baseUpdatedAt) =>
        set((state) => {
          const current = state.draftsByArticleId[articleId];
          return {
            draftsByArticleId: {
              ...state.draftsByArticleId,
              [articleId]: {
                ...current,
                ...changes,
                baseUpdatedAt: current ? current.baseUpdatedAt : baseUpdatedAt,
                changedAt: new Date().toISOString()
              }
            }
          };
        }),
      rebaseDraft: (articleId, baseUpdatedAt) =>
        set((state) => {
          const current = state.draftsByArticleId[articleId];
          return current
            ? {
                draftsByArticleId: {
                  ...state.draftsByArticleId,
                  [articleId]: { ...current, baseUpdatedAt }
                }
              }
            : state;
        }),
      removeDraft: (articleId) =>
        set((state) =>
          articleId in state.draftsByArticleId
            ? {
                draftsByArticleId: withoutDraft(
                  state.draftsByArticleId,
                  articleId
                )
              }
            : state
        ),
      removeAllDrafts: () => set({ draftsByArticleId: {} })
    }),
    {
      name: ARTICLE_DRAFT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ draftsByArticleId: state.draftsByArticleId })
    }
  )
);
