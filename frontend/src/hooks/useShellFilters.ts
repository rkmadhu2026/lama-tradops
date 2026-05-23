import { useOutletContext } from "react-router-dom";
import type { ExchangeCode } from "@/theme/theme";

type RangeKey = "1h" | "24h" | "7d";

export type ShellOutletContext = {
  dateRange: RangeKey;
  exchange: "ALL" | ExchangeCode;
  setDateRange: (r: RangeKey) => void;
  setExchange: (e: "ALL" | ExchangeCode) => void;
  onExport: () => void;
};

export function useShellFilters(): ShellOutletContext {
  return useOutletContext<ShellOutletContext>();
}
