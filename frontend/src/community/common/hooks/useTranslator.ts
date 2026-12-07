import { useCallback } from "react";

import { useTranslation } from "react-i18next";

export type TranslateText = (
  keys: string[],
  interpolation?: Record<string, string | number>
) => string;

/**
 * Scopes translations to a path, e.g.
 * `useTranslator("workspaceModule", "editor")` then `translateText(["focusMode"])`.
 */
const useTranslator = (...path: string[]): TranslateText => {
  const { t } = useTranslation();
  const prefix = path.join(".");

  return useCallback(
    (keys, interpolation) =>
      t(`${prefix}.${keys.join(".")}`, { ...interpolation }),
    [t, prefix]
  );
};

export default useTranslator;
