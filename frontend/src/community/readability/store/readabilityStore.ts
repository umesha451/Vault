import { create } from "zustand";

import {
  ReadabilitySlice,
  createReadabilitySlice
} from "~community/readability/store/readabilitySlice";

/** Readability module state: the latest report per open article. */
export type ReadabilityStore = ReadabilitySlice;

export const useReadabilityStore = create<ReadabilityStore>()((...args) => ({
  ...createReadabilitySlice(...args)
}));
