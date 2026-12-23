import { FC } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { IconName } from "~community/common/enums/IconName";
import { Theme } from "~community/common/enums/Theme";
import useIsDarkTheme from "~community/common/hooks/useIsDarkTheme";
import useTranslator from "~community/common/hooks/useTranslator";
import { useThemeStore } from "~community/common/store/themeStore";

/** One click to the other theme. "System" is on the Account page (ThemePicker). */
const ThemeToggle: FC = () => {
  const translateText = useTranslator("commonModule", "theme");
  const setTheme = useThemeStore((state) => state.setTheme);
  const isDark = useIsDarkTheme();

  return (
    <IconButton
      label={translateText([isDark ? "switchToLight" : "switchToDark"])}
      onClick={() => setTheme(isDark ? Theme.LIGHT : Theme.DARK)}
    >
      <Icon name={isDark ? IconName.SUN : IconName.MOON} size={16} />
    </IconButton>
  );
};

export default ThemeToggle;
