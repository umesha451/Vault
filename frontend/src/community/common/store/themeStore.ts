import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { THEME_STORAGE_KEY } from "~community/common/constants/themeConstants";
import { Theme } from "~community/common/enums/Theme";

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

/** The theme chosen on this browser. Kept on sign-out: it belongs to the device. */
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: Theme.SYSTEM,
      setTheme: (theme) => set({ theme })
    }),
    {
      name: THEME_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // Rehydrated on the client in useTheme, so the server render matches.
      skipHydration: true
    }
  )
);
