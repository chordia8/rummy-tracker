import { createContext, useContext } from "react";

// { dark: boolean, toggle: () => void } — lets any header show the theme switch.
export const ThemeContext = createContext({ dark: false, toggle: () => {} });
export const useThemeToggle = () => useContext(ThemeContext);

// Follows the phone's light/dark setting. The toggle only overrides it until the
// app is closed (sessionStorage), so a past tap can never pin the app to one mode.
const THEME_KEY = "app-theme";
export const systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
export function loadDarkMode() {
  try {
    localStorage.removeItem(THEME_KEY); // older versions saved the choice forever
    const saved = sessionStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved === "dark";
  } catch { /* storage blocked */ }
  return systemDark();
}
export function saveDarkMode(dark) {
  try { sessionStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch { /* private mode */ }
}
export function clearDarkMode() {
  try { sessionStorage.removeItem(THEME_KEY); } catch { /* private mode */ }
}
