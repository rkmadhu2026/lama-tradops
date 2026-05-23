import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import type { ExchangeCode } from "@/theme/theme";
import type { ShellOutletContext } from "@/hooks/useShellFilters";
import { Sidebar } from "@/components/layout/Sidebar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { ExportModal } from "@/components/ui/ExportModal";

type RangeKey = "1h" | "24h" | "7d";

export function AppShell() {
  const [dateRange, setDateRange] = useState<RangeKey>("24h");
  const [exchange, setExchange] = useState<"ALL" | ExchangeCode>("ALL");
  const [exportOpen, setExportOpen] = useState(false);

  const handleExport = useCallback(() => {
    setExportOpen(true);
  }, []);

  return (
    <div className="relative flex min-h-svh">
      <Sidebar />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div
          className="le-grid-overlay absolute inset-0 z-0 opacity-[0.65]"
          aria-hidden
        />
        <div className="relative z-10 flex min-h-svh flex-1 flex-col">
          <Outlet
            context={
              {
                dateRange,
                exchange,
                setDateRange,
                setExchange,
                onExport: handleExport,
              } satisfies ShellOutletContext
            }
          />
        </div>
      </div>
      <ToastContainer />
      <ExportModal 
        isOpen={exportOpen} 
        onClose={() => setExportOpen(false)} 
        dateRange={dateRange} 
        exchange={exchange} 
      />
    </div>
  );
}
