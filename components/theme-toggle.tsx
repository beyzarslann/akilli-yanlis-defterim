"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

// Both labels are rendered; CSS (`dark:`) shows the right one. The server
// does not know the saved theme, so rendering only one label from state
// would not match the HTML and would flash on load.
// compact: icon-only 44x44 button for the mobile top bar; the label stays
// available to screen readers.
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const labelClass = compact ? "sr-only" : "";
  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode etc.: the theme still changes, it just is not saved.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex min-h-11 items-center gap-3 rounded-control border border-ln text-sm font-medium text-mu transition-colors hover:bg-sf2 hover:text-tx ${
        compact ? "min-w-11 justify-center" : "w-full px-3.5"
      }`}
    >
      <span className="hidden items-center gap-3 dark:flex">
        <Sun aria-hidden size={18} />
        <span className={labelClass}>Açık temaya geç</span>
      </span>
      <span className="flex items-center gap-3 dark:hidden">
        <Moon aria-hidden size={18} />
        <span className={labelClass}>Koyu temaya geç</span>
      </span>
    </button>
  );
}
