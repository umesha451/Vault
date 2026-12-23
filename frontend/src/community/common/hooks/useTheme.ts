import { useEffect } from "react";

import { useThemeStore } from "~community/common/store/themeStore";

/** Puts the chosen theme on <html>, where globals.css reads it. Used once, in _app. */
const useTheme = (): void => {
  useEffect(() => {
    // Subscribed before rehydrating, so the saved theme is applied and never the default.
    const unsubscribe = useThemeStore.subscribe(({ theme }) => {
      document.documentElement.dataset.theme = theme;
    });
    useThemeStore.persist.rehydrate();
    return unsubscribe;
  }, []);
};

export default useTheme;
