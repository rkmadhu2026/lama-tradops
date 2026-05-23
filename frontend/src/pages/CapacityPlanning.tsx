import { PageFrame } from "@/components/layout/PageFrame";
import { Card } from "@/components/ui/Card";
import { theme } from "@/theme/theme";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine,
} from "recharts";

interface ResourceRow {
  name: string;
  type: string;
  current: number;
  peak: number;
  capacity: number;
  threshold: number;
  headroom: number;
  status: "healthy" | "warning" | "breach";
}

const RESOURCES: ResourceRow[] = [
  {
    name: "OMS Pods (replicas)",
    type: "Compute",
    current: 5,
    peak: 11,
    capacity: 16,
    threshold: 11,
    headroom: 45,
    status: "healthy",
  },
  {
    name: "API Gateway CPU",
    type: "Compute",
    current: 54,
    peak: 68,
    capacity: 100,
    threshold: 70,
    headroom: 32,
    status: "warning",
  },
  {
    name: "OMS CPU (avg %)",
    type: "Compute",
    current: 62,
    peak: 97,
    capacity: 100,
    threshold: 70,
    headroom: 3,
    status: "breach",
  },
  {
    name: "PostgreSQL Connections",
    type: "Database",
    current: 14,
    peak: 19,
    capacity: 20,
    threshold: 16,
    headroom: 5,
    status: "warning",
  },
  {
    name: "Kafka Partition Depth",
    type: "Messaging",
    current: 3200,
    peak: 5100,
    capacity: 10000,
    threshold: 6667,
    headroom: 95,
    status: "healthy",
  },
  {
    name: "Log Storage (TB)",
    type: "Storage",
    current: 4.2,
    peak: 4.2,
    capacity: 10,
    threshold: 6.7,
    headroom: 57,
    status: "healthy",
  },
  {
    name: "Network Egress (Gbps)",
    type: "Network",
    current: 1.4,
    peak: 2.8,
    capacity: 10,
    threshold: 6.7,
    headroom: 257,
    status: "healthy",
  },
];

// 12-month utilisation trend (mock)
const TREND = Array.from({ length: 12 }, (_, i) => {
  const month = new Date(2025, 6 + i, 1).toLocaleString("default", {
    month: "short",
  });
  const base = 35 + i * 2.8;
  return {
    month,
    cpu: Math.round(base),
    memory: Math.round(base * 0.82),
    connections: Math.round(base * 0.6),
    threshold: 70,
  };
});

const STATUS_COLORS = {
  healthy: "#10b981",
  warning: "#f59e0b",
  breach: "#ef4444",
};

function UtilBar({
  value,
  capacity,
  threshold,
}: {
  value: number;
  capacity: number;
  threshold: number;
}) {
  const pct = Math.min((value / capacity) * 100, 100);
  const threshPct = (threshold / capacity) * 100;
  const color =
    pct >= 100
      ? STATUS_COLORS.breach
      : pct >= threshPct
        ? STATUS_COLORS.warning
        : STATUS_COLORS.healthy;
  return (
    <div className="relative h-2.5 w-full rounded-full bg-slate-100">
      <div
        className="h-2.5 rounded-full transition-all"
        style={{ width: `${pct}%`, background: color }}
      />
      {/* Threshold marker */}
      <div
        className="absolute top-0 h-2.5 w-0.5 rounded bg-orange-400"
        style={{ left: `${threshPct}%` }}
        title={`Threshold: ${threshold}`}
      />
    </div>
  );
}

const FORECAST = Array.from({ length: 6 }, (_, i) => ({
  month: new Date(2026, 5 + i, 1).toLocaleString("default", {
    month: "short",
    year: "2-digit",
  }),
  projected: Math.round(62 + i * 3.5),
  capacity: 100,
  threshold: 70,
}));

export function CapacityPlanning() {
  const warnings = RESOURCES.filter(
    (r) => r.status === "warning" || r.status === "breach",
  );

  return (
    <PageFrame
      title="Capacity Planning"
      subtitle="Current vs peak vs capacity utilisation. Exchange rules require ≥ 1.5× peak headroom; alert threshold at 70% utilisation."
    >
      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="rounded-lg border p-4"
          style={{ borderColor: "var(--le-border)" }}
        >
          <div className="text-xs uppercase text-[var(--le-muted)]">
            Resources Monitored
          </div>
          <div className="mt-2 text-2xl font-bold">{RESOURCES.length}</div>
        </div>
        <div className="rounded-lg border p-4 border-emerald-200 bg-emerald-50/50">
          <div className="text-xs uppercase text-[var(--le-muted)]">
            Healthy
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600">
            {RESOURCES.filter((r) => r.status === "healthy").length}
          </div>
        </div>
        <div className="rounded-lg border p-4 border-amber-200 bg-amber-50/50">
          <div className="text-xs uppercase text-[var(--le-muted)]">
            Near Threshold (Warning)
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-500">
            {RESOURCES.filter((r) => r.status === "warning").length}
          </div>
        </div>
        <div className="rounded-lg border p-4 border-red-200 bg-red-50/50">
          <div className="text-xs uppercase text-[var(--le-muted)]">
            Threshold Breached
          </div>
          <div className="mt-2 text-2xl font-bold text-red-600">
            {RESOURCES.filter((r) => r.status === "breach").length}
          </div>
        </div>
      </div>

      {/* Attention required */}
      {warnings.length > 0 && (
        <Card title="⚠ Attention Required">
          <div className="space-y-2">
            {warnings.map((r) => (
              <div
                key={r.name}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm"
                style={{
                  borderColor: STATUS_COLORS[r.status],
                  borderLeftWidth: 4,
                  background: `${STATUS_COLORS[r.status]}08`,
                }}
              >
                <div>
                  <span className="font-semibold">{r.name}</span>
                  <span className="ml-2 text-xs text-[var(--le-muted)]">
                    {r.type}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span>
                    Peak: <strong>{r.peak}</strong> / Capacity: {r.capacity}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 font-semibold capitalize"
                    style={{
                      color: STATUS_COLORS[r.status],
                      background: `${STATUS_COLORS[r.status]}18`,
                    }}
                  >
                    {r.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Resource table */}
      <Card title="Resource Utilisation Table">
        <p className="mb-4 text-xs text-[var(--le-muted)]">
          NSE rule: capacity ≥ 1.5× peak (threshold marked with orange bar on
          utilisation strip)
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b text-xs uppercase tracking-wide text-[var(--le-muted)]"
                style={{ borderColor: "var(--le-border)" }}
              >
                <th className="py-3 pr-4 font-medium">Resource</th>
                <th className="py-3 pr-4 font-medium">Type</th>
                <th className="py-3 pr-4 font-medium">Current</th>
                <th className="py-3 pr-4 font-medium">Peak</th>
                <th className="py-3 pr-4 font-medium">Capacity</th>
                <th className="py-3 pr-4 font-medium w-48">Utilisation</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {RESOURCES.map((r) => (
                <tr
                  key={r.name}
                  className="border-b hover:bg-slate-50/60"
                  style={{ borderColor: "var(--le-border)" }}
                >
                  <td className="py-3 pr-4 font-medium">{r.name}</td>
                  <td className="py-3 pr-4 text-xs text-[var(--le-muted)]">
                    {r.type}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{r.current}</td>
                  <td className="py-3 pr-4 tabular-nums font-semibold">
                    {r.peak}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{r.capacity}</td>
                  <td className="py-3 pr-4 w-48">
                    <div className="space-y-1">
                      <UtilBar
                        value={r.peak}
                        capacity={r.capacity}
                        threshold={r.threshold}
                      />
                      <div className="text-xs text-[var(--le-muted)]">
                        {Math.round((r.peak / r.capacity) * 100)}% peak
                        utilisation
                      </div>
                    </div>
                  </td>
                  <td className="py-3">
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-semibold capitalize"
                      style={{
                        color: STATUS_COLORS[r.status],
                        background: `${STATUS_COLORS[r.status]}18`,
                      }}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Trend chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="12-Month Utilisation Trend">
          <div className="h-72">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={0}
            >
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <ReferenceLine
                  y={70}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: "70% Alert", fontSize: 10, fill: "#f59e0b" }}
                />
                <Line
                  type="monotone"
                  dataKey="cpu"
                  name="CPU Avg %"
                  stroke={theme.brand.primary}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="memory"
                  name="Memory %"
                  stroke={theme.brand.accent}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="connections"
                  name="DB Conn %"
                  stroke={theme.exchange.NSE}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="6-Month CPU Forecast">
          <div className="h-72">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={0}
            >
              <BarChart data={FORECAST}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="4 4" />
                <Bar
                  dataKey="projected"
                  name="Projected CPU %"
                  fill={theme.brand.primary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-[var(--le-muted)]">
            Linear projection based on 12-month growth rate. Action recommended
            before threshold breach (est. Aug 2026).
          </p>
        </Card>
      </div>
    </PageFrame>
  );
}
