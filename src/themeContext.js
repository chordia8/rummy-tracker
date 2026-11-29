import { createContext, useContext } from "react";

// { dark: boolean, toggle: () => void } — lets any header show the theme switch.
export const ThemeContext = createContext({ dark: false, toggle: () => {} });
export const useThemeToggle = () => useContext(ThemeContext);

// Remembered on this phone; first visit follows the system setting.
const THEME_KEY = "app-theme";
export function loadDarkMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  } catch { return false; }
}
export function saveDarkMode(dark) {
  try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch { /* private mode */ }
}
