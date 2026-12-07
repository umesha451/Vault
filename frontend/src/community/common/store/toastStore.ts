import { create } from "zustand";

import { ToastType } from "~community/common/enums/ToastType";

export interface ToastMessage {
  toastType: ToastType;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastState {
  toast: ToastMessage | null;
  setToastMessage: (toast: ToastMessage) => void;
  closeToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toast: null,
  setToastMessage: (toast) => set({ toast }),
  closeToast: () => set({ toast: null })
}));
