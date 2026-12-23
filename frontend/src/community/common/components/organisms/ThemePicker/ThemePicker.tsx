import { FC } from "react";

import { Theme } from "~community/common/enums/Theme";
import useTranslator from "~community/common/hooks/useTranslator";
import { useThemeStore } from "~community/common/store/themeStore";

const ThemePicker: FC = () => {
  const translateText = useTranslator("commonModule", "theme");
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <fieldset
      aria-describedby="theme-hint"
      className="m-0 flex min-w-0 flex-col gap-3 border-none p-0"
    >
      <legend className="mb-2 p-0 text-body font-semibold text-text-strong">
        {translateText(["title"])}
      </legend>
      <div className="flex flex-wrap gap-2">
        {Object.values(Theme).map((option) => (
          <label
            key={option}
            className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-divider px-3 text-label text-text-soft has-checked:border-accent has-checked:bg-accent-bg has-checked:text-accent-text"
          >
            <input
              type="radio"
              name="theme"
              value={option}
              checked={theme === option}
              onChange={() => setTheme(option)}
              className="m-0 accent-primary"
            />
            {translateText([option])}
          </label>
        ))}
      </div>
      <p id="theme-hint" className="m-0 text-label text-text-muted">
        {translateText(["hint"])}
      </p>
    </fieldset>
  );
};

export default ThemePicker;
