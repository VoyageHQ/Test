"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Menu, MenuItem } from "./ui";
import { Check, Monitor, Moon, Sun } from "./icons";

type Theme = "light" | "dark" | "system";

const ThemeContext = createContext<{
  theme: Theme;
  resolved: "light" | "dark";
  setTheme: (t: Theme) => void;
}>({ theme: "system", resolved: "dark", setTheme: () => {} });

export const useTheme = () => useContext(ThemeContext);

const STORAGE_KEY = "vercel-replica-theme";

/**
 * Injected before hydration so the correct theme class is on <html> for the
 * very first paint — avoids the light/dark flash Vercel also guards against.
 */
export const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('${STORAGE_KEY}') || 'system';
    var d = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', d);
    document.documentElement.style.colorScheme = d ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("dark");

  const apply = useCallback((next: Theme) => {
    const isDark =
      next === "dark" ||
      (next === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    setResolved(isDark ? "dark" : "light");
  }, []);

  useEffect(() => {
    const stored = (localStorage.getItem(STORAGE_KEY) as Theme) || "system";
    setThemeState(stored);
    apply(stored);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem(STORAGE_KEY) as Theme || "system") === "system") apply("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [apply]);

  const setTheme = useCallback(
    (next: Theme) => {
      localStorage.setItem(STORAGE_KEY, next);
      setThemeState(next);
      apply(next);
    },
    [apply]
  );

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme }}>{children}</ThemeContext.Provider>
  );
}

export function ThemeToggle({ compact }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const options: { id: Theme; label: string; icon: ReactNode }[] = [
    { id: "system", label: "System", icon: <Monitor size={14} /> },
    { id: "light", label: "Light", icon: <Sun size={14} /> },
    { id: "dark", label: "Dark", icon: <Moon size={14} /> },
  ];

  if (compact) {
    return (
      <Menu
        align="end"
        width={150}
        trigger={
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-900 transition-colors hover:bg-gray-200 hover:text-gray-1000"
            aria-label="Toggle theme"
          >
            <Sun size={16} className="dark:hidden" />
            <Moon size={16} className="hidden dark:block" />
          </button>
        }
      >
        {(close) =>
          options.map((o) => (
            <MenuItem
              key={o.id}
              icon={o.icon}
              suffix={theme === o.id ? <Check size={13} /> : undefined}
              onClick={() => {
                setTheme(o.id);
                close();
              }}
            >
              {o.label}
            </MenuItem>
          ))
        }
      </Menu>
    );
  }

  // Segmented control — matches the switcher in Vercel's footer/settings.
  return (
    <div className="inline-flex items-center rounded-full border border-gray-400 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => setTheme(o.id)}
          aria-label={o.label}
          title={o.label}
          className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
            theme === o.id ? "bg-gray-200 text-gray-1000" : "text-gray-700 hover:text-gray-1000"
          }`}
        >
          {o.icon}
        </button>
      ))}
    </div>
  );
}
