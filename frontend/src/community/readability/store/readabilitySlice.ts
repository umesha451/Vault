import { StateCreator } from "zustand";

import { ReadabilityReport } from "~community/readability/types/ReadabilityTypes";

/** Latest readability report per open article, published by its editor. */
export interface ReadabilitySlice {
  readabilityByArticleId: Record<number, ReadabilityReport>;
  setReadabilityReport: (articleId: number, report: ReadabilityReport) => void;
}

export const createReadabilitySlice: StateCreator<ReadabilitySlice> = (
  set
) => ({
  readabilityByArticleId: {},
  setReadabilityReport: (articleId, report) =>
    set((state) => ({
      readabilityByArticleId: {
        ...state.readabilityByArticleId,
        [articleId]: report
      }
    }))
});
