import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AppThemeContext } from "@/theme/appThemeContext";
import {
  STORAGE_KEY_THEME,
  STORAGE_KEY_THEME_LEGACY,
  THEME_IDS,
  type ThemeId,
} from "@/theme/themes";

function readStoredTheme(): ThemeId {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY_THEME) ??
      localStorage.getItem(STORAGE_KEY_THEME_LEGACY);
    if (raw && (THEME_IDS as readonly string[]).includes(raw))
      return raw as ThemeId;
  } catch {
    /* ignore */
  }
  return "obsidian";
}

function initialTheme(): ThemeId {
  if (typeof window === "undefined") return "obsidian";
  return readStoredTheme();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeState] = useState<ThemeId>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      localStorage.setItem(STORAGE_KEY_THEME, themeId);
    } catch {
      /* ignore */
    }
  }, [themeId]);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeState(id);
  }, []);

  const value = useMemo(() => ({ themeId, setThemeId }), [themeId, setThemeId]);

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}
