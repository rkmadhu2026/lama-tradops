import { createContext } from "react";
import type { ThemeId } from "@/theme/themes";

export type ThemeContextValue = {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
};

export const AppThemeContext = createContext<ThemeContextValue | null>(null);
