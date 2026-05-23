/** ArgusTradeOps System — design tokens */
export const theme = {
  brand: {
    primary: "#2563EB",
    secondary: "#0F172A",
    accent: "#F97316",
  },
  exchange: {
    NSE: "#1E88E5",
    NFO: "#FB8C00",
    BSE: "#43A047",
    BFO: "#8E24AA",
  },
  severity: {
    critical: "#DC2626",
    high: "#EA580C",
    medium: "#D97706",
    low: "#16A34A",
  },
  status: {
    healthy: "#16A34A",
    warning: "#F59E0B",
    breach: "#DC2626",
    unknown: "#64748B",
  },
  dashboard: {
    background: "#F8FAFC",
    card: "#FFFFFF",
    border: "#E2E8F0",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
  },
} as const;

export type ExchangeCode = keyof typeof theme.exchange;
