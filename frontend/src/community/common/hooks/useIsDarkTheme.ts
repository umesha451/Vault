import { useSyncExternalStore } from "react";

import { DARK_SCHEME_QUERY } from "~community/common/constants/themeConstants";
import { Theme } from "~community/common/enums/Theme";
import { useThemeStore } from "~community/common/store/themeStore";

const subscribeToDevice = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(DARK_SCHEME_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the dark theme is showing now, chosen or followed from the device. */
const useIsDarkTheme = (): boolean => {
  const theme = useThemeStore((state) => state.theme);
  const isDeviceDark = useSyncExternalStore(
    subscribeToDevice,
    () => window.matchMedia(DARK_SCHEME_QUERY).matches,
    () => true
  );
  return theme === Theme.SYSTEM ? isDeviceDark : theme === Theme.DARK;
};

export default useIsDarkTheme;
