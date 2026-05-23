import { useContext } from "react";
import {
  AppThemeContext,
  type ThemeContextValue,
} from "@/theme/appThemeContext";

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(AppThemeContext);
  if (!ctx) throw new Error("useAppTheme must be used within ThemeProvider");
  return ctx;
}
