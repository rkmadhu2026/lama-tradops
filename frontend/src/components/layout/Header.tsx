import { CalendarRange, Download } from "lucide-react";
import type { ExchangeCode } from "@/theme/theme";
import { ThemeStrip } from "@/components/settings/ThemePicker";
import { NotificationCenter } from "@/components/ui/NotificationCenter";

type RangeKey = "1h" | "24h" | "7d";

const ranges: { key: RangeKey; label: string }[] = [
  { key: "1h", label: "1h" },
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
];

const exchanges: Array<"ALL" | ExchangeCode> = [
  "ALL",
  "NSE",
  "NFO",
  "BSE",
  "BFO",
];

export function Header({
  title,
  subtitle,
  dateRange,
  onDateRangeChange,
  exchange,
  onExchangeChange,
  onExport,
}: {
  title: string;
  subtitle?: string;
  dateRange: RangeKey;
  onDateRangeChange: (r: RangeKey) => void;
  exchange: "ALL" | ExchangeCode;
  onExchangeChange: (e: "ALL" | ExchangeCode) => void;
  onExport?: () => void;
}) {
  return (
    <header
      className="sticky top-0 z-20 flex flex-wrap items-start justify-between gap-6 border-b px-8 py-6 backdrop-blur-xl transition-all duration-500"
      style={{
        borderColor: "var(--le-header-border)",
        background: "var(--le-header-bg)",
        boxShadow: "0 15px 45px -30px rgba(0,0,0,0.5)",
      }}
    >
      <div className="flex-1">
        <h1 className="bg-gradient-to-r from-[var(--le-text)] via-[var(--le-primary)] to-[var(--le-accent)] bg-clip-text text-2xl font-black tracking-tight text-transparent">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-4xl text-[13px] font-bold leading-relaxed text-[var(--le-muted)] opacity-80">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <div className="hidden items-center gap-3 lg:flex" title="Quick theme">
          <ThemeStrip />
        </div>
        
        <NotificationCenter />

        <div
          className="flex items-center gap-1.5 rounded-2xl border p-1.5 shadow-sm"
          style={{
            borderColor: "var(--le-border)",
            background: "var(--le-card-solid)",
            boxShadow: "var(--le-glass-shadow)",
          }}
        >
          <CalendarRange
            className="ml-3 size-4.5 text-[var(--le-primary)]"
            aria-hidden
          />
          {ranges.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => onDateRangeChange(key)}
              className={
                dateRange === key
                  ? "rounded-xl px-4 py-2 text-[11px] font-black text-white shadow-lg transition-all duration-300"
                  : "rounded-xl px-4 py-2 text-[11px] font-black text-[var(--le-muted)] hover:bg-[var(--le-border)] transition-all duration-300"
              }
              style={
                dateRange === key
                  ? {
                      background: `linear-gradient(135deg, var(--le-primary), var(--le-accent))`,
                      boxShadow: "0 4px 12px -2px var(--le-primary)",
                    }
                  : undefined
              }
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3">
          <span className="sr-only">Exchange</span>
          <select
            value={exchange}
            onChange={(e) =>
              onExchangeChange(e.target.value as "ALL" | ExchangeCode)
            }
            className="le-select min-w-[12rem] py-2.5 font-black text-xs uppercase tracking-widest shadow-sm"
          >
            {exchanges.map((ex) => (
              <option key={ex} value={ex}>
                {ex === "ALL" ? "All Exchanges" : ex}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-2.5 rounded-2xl px-6 py-2.5 text-xs font-black uppercase tracking-[0.1em] text-white shadow-xl transition-all duration-300 hover:scale-[1.05] hover:brightness-110 active:scale-[0.98]"
          style={{
            background: `linear-gradient(135deg, var(--le-accent), var(--le-primary))`,
            boxShadow: "0 8px 20px -6px var(--le-accent)",
          }}
        >
          <Download className="size-4.5" aria-hidden />
          Export
        </button>
      </div>
    </header>
  );
}
