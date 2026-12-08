import { create } from "zustand";

/** Comment module UI state: which thread is open below its paragraph. */
interface CommentStore {
  openThreadId: number | null;
  setOpenThread: (commentId: number | null) => void;
}

export const useCommentStore = create<CommentStore>()((set) => ({
  openThreadId: null,
  setOpenThread: (openThreadId) => set({ openThreadId })
}));
