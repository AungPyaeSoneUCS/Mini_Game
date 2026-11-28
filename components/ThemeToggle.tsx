"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

const STORAGE_KEY = "neon-game-hub-theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const prefersLight =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    const initial: Theme = stored === "light" || stored === "dark" ? stored : prefersLight ? "light" : "dark";

    document.documentElement.dataset.theme = initial;
    setTheme(initial);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);

    // Let canvas games know the palette changed even if they do not observe attributes.
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  };

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to night mode" : "Switch to day mode"}
      title={isLight ? "Switch to night mode" : "Switch to day mode"}
      className="fixed right-4 top-4 z-[9998] inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-700/70 bg-slate-900/70 text-slate-200 shadow-lg shadow-black/20 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/70 hover:text-cyan-300 hover:shadow-cyan-500/20 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:right-6 sm:top-6"
    >
      {mounted ? (
        isLight ? (
          <Moon size={18} aria-hidden="true" />
        ) : (
          <Sun size={18} aria-hidden="true" />
        )
      ) : (
        <span className="block h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
