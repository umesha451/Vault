import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ThemeToggle from "~community/common/components/molecules/ThemeToggle/ThemeToggle";
import ThemePicker from "~community/common/components/organisms/ThemePicker/ThemePicker";
import {
  THEME_SCRIPT,
  THEME_STORAGE_KEY
} from "~community/common/constants/themeConstants";
import { Theme } from "~community/common/enums/Theme";
import useTheme from "~community/common/hooks/useTheme";
import { useThemeStore } from "~community/common/store/themeStore";

const ThemedPage = () => {
  useTheme();
  return (
    <>
      <ThemeToggle />
      <ThemePicker />
    </>
  );
};

const themeOnPage = () => document.documentElement.dataset.theme;

const runHeadScript = () => new Function(THEME_SCRIPT)();

describe("theme", () => {
  beforeEach(() => {
    act(() => useThemeStore.setState({ theme: Theme.SYSTEM }));
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("follows the device until a theme is chosen", () => {
    render(<ThemedPage />);

    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
    // The stubbed device is dark.
    expect(
      screen.getByRole("button", { name: "Switch to light theme" })
    ).toBeInTheDocument();
  });

  it("applies and saves the picked theme, and the toggle follows", async () => {
    render(<ThemedPage />);

    await userEvent.click(screen.getByRole("radio", { name: "Light" }));

    expect(themeOnPage()).toBe(Theme.LIGHT);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toContain(Theme.LIGHT);

    await userEvent.click(
      screen.getByRole("button", { name: "Switch to dark theme" })
    );

    expect(themeOnPage()).toBe(Theme.DARK);
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("restores the saved theme before the page renders", async () => {
    const { unmount } = render(<ThemedPage />);
    await userEvent.click(screen.getByRole("radio", { name: "Light" }));
    unmount();
    document.documentElement.removeAttribute("data-theme");

    runHeadScript();

    expect(themeOnPage()).toBe(Theme.LIGHT);
  });

  it("leaves a first visit to the device", () => {
    runHeadScript();

    expect(document.documentElement).not.toHaveAttribute("data-theme");
  });
});
