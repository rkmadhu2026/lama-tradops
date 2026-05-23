import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { useShellFilters } from "@/hooks/useShellFilters";

export function PageFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { dateRange, exchange, setDateRange, setExchange, onExport } =
    useShellFilters();
  return (
    <>
      <Header
        title={title}
        subtitle={subtitle}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        exchange={exchange}
        onExchangeChange={setExchange}
        onExport={onExport}
      />
      <main className="flex-1 space-y-10 px-10 py-10">{children}</main>
    </>
  );
}
