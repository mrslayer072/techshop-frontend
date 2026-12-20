"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { browserStorage } from "@/lib/browserStorage";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const themeStorage = browserStorage("theme");

export function ThemeProvider({ children }: { children: ReactNode }) {
  const stored = themeStorage.useValue();
  const mounted = stored !== undefined;
  const theme: Theme =
    stored === "light" || stored === "dark"
      ? stored
      : mounted && window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
  }, [theme, mounted]);

  const toggleTheme = () =>
    themeStorage.write(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
