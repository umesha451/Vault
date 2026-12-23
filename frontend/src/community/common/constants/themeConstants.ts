export const THEME_STORAGE_KEY = "vault-theme";

export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** Runs in <head> before the first paint, so a chosen theme never flashes the other one. */
export const THEME_SCRIPT = `const saved = JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}")); if (saved) document.documentElement.dataset.theme = saved.state.theme;`;
