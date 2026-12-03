// Shared by the inline theme script (app/layout.tsx) and ThemeToggle.
// Changing the key resets every user's saved theme.
export const THEME_STORAGE_KEY = "theme";

export type Theme = "dark" | "light";
