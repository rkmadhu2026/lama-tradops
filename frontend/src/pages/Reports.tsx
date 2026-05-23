import { useState } from "react";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";

type ReportType =
  | "Preliminary RCA"
  | "System Audit"
  | "Cyber Audit"
  | "VAPT ATR"
  | "Capacity Report"
  | "DR Drill Report"
  | "Incident Summary";
type ReportStatus = "Generated" | "Submitted" | "Pending" | "Overdue";

interface ReportEntry {
  id: string;
  type: ReportType;
  title: string;
  period: string;
  generatedAt: string;
  submittedAt: string | null;
  status: ReportStatus;
  exchange: string;
  pages: number;
  linkedIncident?: string;
}

const STATUS_COLORS: Record<ReportStatus, string> = {
  Generated: "#3b82f6",
  Submitted: "#10b981",
  Pending: "#f59e0b",
  Overdue: "#ef4444",
};

const TYPE_COLORS: Record<ReportType, string> = {
  "Preliminary RCA": theme.severity.critical,
  "System Audit": theme.brand.primary,
  "Cyber Audit": "#8b5cf6",
  "VAPT ATR": "#d97706",
  "Capacity Report": theme.exchange.NSE,
  "DR Drill Report": theme.exchange.NFO,
  "Incident Summary": "#64748b",
};

const REPORTS: ReportEntry[] = [
  {
    id: "RPT-2026-0021",
    type: "Preliminary RCA",
    title: "Preliminary RCA — INC-2026-0142 OMS CPU Exhaustion",
    period: "May 5, 2026",
    generatedAt: "May 5, 2026 10:15",
    submittedAt: "May 5, 2026 10:45",
    status: "Submitted",
    exchange: "NSE",
    pages: 3,
    linkedIncident: "INC-2026-0142",
  },
  {
    id: "RPT-2026-0020",
    type: "Preliminary RCA",
    title: "Preliminary RCA — INC-2026-0141 Gateway 504",
    period: "Apr 28, 2026",
    generatedAt: "Apr 28, 2026 15:30",
    submittedAt: "Apr 28, 2026 16:00",
    status: "Submitted",
    exchange: "NFO",
    pages: 2,
    linkedIncident: "INC-2026-0141",
  },
  {
    id: "RPT-2026-0018",
    type: "DR Drill Report",
    title: "DR Drill Outcome — DRILL-2026-02 (May 2026)",
    period: "May 3, 2026",
    generatedAt: "May 4, 2026 11:00",
    submittedAt: null,
    status: "Generated",
    exchange: "NSE",
    pages: 8,
  },
  {
    id: "RPT-2026-0015",
    type: "Incident Summary",
    title: "Monthly Incident Summary — April 2026",
    period: "April 2026",
    generatedAt: "May 1, 2026 09:00",
    submittedAt: null,
    status: "Generated",
    exchange: "NSE/NFO/BSE",
    pages: 12,
  },
  {
    id: "RPT-2026-0012",
    type: "Capacity Report",
    title: "Quarterly Capacity Report Q1 2026",
    period: "Jan–Mar 2026",
    generatedAt: "Apr 2, 2026 10:00",
    submittedAt: "Apr 3, 2026 14:00",
    status: "Submitted",
    exchange: "NSE",
    pages: 24,
  },
  {
    id: "RPT-2026-0008",
    type: "VAPT ATR",
    title: "VAPT ATR — Audit Findings Response Jan 2026",
    period: "FY2026 Q3",
    generatedAt: "Feb 14, 2026 12:00",
    submittedAt: "Feb 15, 2026 09:00",
    status: "Submitted",
    exchange: "NSE",
    pages: 18,
  },
  {
    id: "RPT-2026-0030",
    type: "System Audit",
    title: "System Audit Report — FY2026 (Preliminary)",
    period: "FY2026",
    generatedAt: null as unknown as string,
    submittedAt: null,
    status: "Pending",
    exchange: "NSE",
    pages: 0,
  },
  {
    id: "RPT-2026-0031",
    type: "Cyber Audit",
    title: "Cyber Audit Report — FY2026",
    period: "FY2026",
    generatedAt: null as unknown as string,
    submittedAt: null,
    status: "Pending",
    exchange: "NSE",
    pages: 0,
  },
];

// Charts data
const BY_TYPE = Object.entries(
  REPORTS.reduce<Record<string, number>>((acc, r) => {
    acc[r.type] = (acc[r.type] || 0) + 1;
    return acc;
  }, {}),
).map(([name, value]) => ({ name, value }));

const MONTHLY_COUNTS = [
  { month: "Jan", reports: 3 },
  { month: "Feb", reports: 4 },
  { month: "Mar", reports: 2 },
  { month: "Apr", reports: 5 },
  { month: "May", reports: 3 },
];

const SUBMISSION_RATE = [
  {
    name: "Submitted on time",
    value: REPORTS.filter((r) => r.status === "Submitted").length,
  },
  {
    name: "Pending / Draft",
    value: REPORTS.filter(
      (r) => r.status === "Generated" || r.status === "Pending",
    ).length,
  },
  {
    name: "Overdue",
    value: REPORTS.filter((r) => r.status === "Overdue").length,
  },
];

const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export function Reports() {
  const [filterType, setFilterType] = useState<ReportType | "All">("All");
  const [filterStatus, setFilterStatus] = useState<ReportStatus | "All">("All");

  const types = ["All", ...Array.from(new Set(REPORTS.map((r) => r.type)))] as (
    | ReportType
    | "All"
  )[];
  const statuses: (ReportStatus | "All")[] = [
    "All",
    "Submitted",
    "Generated",
    "Pending",
    "Overdue",
  ];

  const visible = REPORTS.filter((r) => {
    const typeOk = filterType === "All" || r.type === filterType;
    const statusOk = filterStatus === "All" || r.status === filterStatus;
    return typeOk && statusOk;
  });

  return (
    <PageFrame
      title="Reports"
      subtitle="All generated and submitted compliance reports — preliminary RCAs, system/cyber audit, VAPT ATR, capacity reports, and drill summaries. Export for NSE / SEBI submission."
    >
      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Reports",
            value: REPORTS.length,
            color: "var(--le-primary)",
          },
          {
            label: "Submitted",
            value: REPORTS.filter((r) => r.status === "Submitted").length,
            color: "#10b981",
          },
          {
            label: "Pending Generation",
            value: REPORTS.filter((r) => r.status === "Pending").length,
            color: "#f59e0b",
          },
          {
            label: "Submission Rate",
            value: `${Math.round((REPORTS.filter((r) => r.status === "Submitted").length / REPORTS.length) * 100)}%`,
            color: "#10b981",
          },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-lg border p-4"
            style={{ borderColor: "var(--le-border)" }}
          >
            <div className="text-xs uppercase text-[var(--le-muted)]">
              {k.label}
            </div>
            <div
              className="mt-2 text-2xl font-bold tabular-nums"
              style={{ color: k.color }}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Reports by Type">
          <div className="h-56">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={0}
            >
              <PieChart>
                <Pie
                  data={BY_TYPE}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ value }) => `${value}`}
                >
                  {BY_TYPE.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={
                        Object.values(TYPE_COLORS)[
                          i % Object.values(TYPE_COLORS).length
                        ]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Monthly Report Volume">
          <div className="h-56">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={0}
            >
              <BarChart data={MONTHLY_COUNTS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="reports"
                  fill={theme.brand.primary}
                  radius={[4, 4, 0, 0]}
                  name="Reports"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Submission Status">
          <div className="h-56">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={0}
            >
              <PieChart>
                <Pie
                  data={SUBMISSION_RATE}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                >
                  {SUBMISSION_RATE.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Report list */}
      <Card title="All Reports">
        {/* Filters */}
        <div className="mb-4 space-y-2">
          <div className="flex flex-wrap gap-1">
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className="rounded border px-2 py-0.5 text-xs font-medium transition"
                style={{
                  borderColor:
                    filterType === t
                      ? t !== "All"
                        ? TYPE_COLORS[t]
                        : "var(--le-primary)"
                      : "var(--le-border)",
                  color:
                    filterType === t
                      ? t !== "All"
                        ? TYPE_COLORS[t]
                        : "var(--le-primary)"
                      : "var(--le-muted)",
                  background:
                    filterType === t && t !== "All"
                      ? `${TYPE_COLORS[t]}12`
                      : undefined,
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className="rounded border px-2 py-0.5 text-xs font-medium transition"
                style={{
                  borderColor:
                    filterStatus === s
                      ? s !== "All"
                        ? STATUS_COLORS[s]
                        : "var(--le-primary)"
                      : "var(--le-border)",
                  color:
                    filterStatus === s
                      ? s !== "All"
                        ? STATUS_COLORS[s]
                        : "var(--le-primary)"
                      : "var(--le-muted)",
                  background:
                    filterStatus === s && s !== "All"
                      ? `${STATUS_COLORS[s]}12`
                      : undefined,
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b text-xs uppercase tracking-wide text-[var(--le-muted)]"
                style={{ borderColor: "var(--le-border)" }}
              >
                <th className="py-3 pr-3 font-medium">ID</th>
                <th className="py-3 pr-4 font-medium">Report</th>
                <th className="py-3 pr-4 font-medium">Type</th>
                <th className="py-3 pr-4 font-medium">Exchange</th>
                <th className="py-3 pr-4 font-medium">Generated</th>
                <th className="py-3 pr-4 font-medium">Submitted</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr
                  key={r.id}
                  className="border-b hover:bg-slate-50/60"
                  style={{ borderColor: "var(--le-border)" }}
                >
                  <td className="py-3 pr-3 font-mono text-xs text-[var(--le-muted)]">
                    {r.id}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-medium leading-snug">{r.title}</div>
                    <div className="text-xs text-[var(--le-muted)]">
                      {r.period}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="rounded px-1.5 py-0.5 text-xs font-semibold"
                      style={{
                        color: TYPE_COLORS[r.type],
                        background: `${TYPE_COLORS[r.type]}18`,
                      }}
                    >
                      {r.type}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs">{r.exchange}</td>
                  <td className="py-3 pr-4 text-xs tabular-nums text-[var(--le-muted)]">
                    {r.generatedAt || "—"}
                  </td>
                  <td className="py-3 pr-4 text-xs tabular-nums text-[var(--le-muted)]">
                    {r.submittedAt || "—"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-semibold"
                      style={{
                        color: STATUS_COLORS[r.status],
                        background: `${STATUS_COLORS[r.status]}18`,
                      }}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-1">
                      {r.status === "Generated" && (
                        <button
                          className="rounded border px-2 py-1 text-xs transition hover:bg-blue-50"
                          style={{ borderColor: "#3b82f6", color: "#3b82f6" }}
                        >
                          Submit
                        </button>
                      )}
                      {r.status === "Pending" && (
                        <button
                          className="rounded border px-2 py-1 text-xs transition hover:bg-amber-50"
                          style={{ borderColor: "#f59e0b", color: "#f59e0b" }}
                        >
                          Generate
                        </button>
                      )}
                      {(r.status === "Submitted" ||
                        r.status === "Generated") && (
                        <button
                          className="rounded border px-2 py-1 text-xs transition hover:bg-slate-50"
                          style={{ borderColor: "var(--le-border)" }}
                        >
                          PDF
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </PageFrame>
  );
}
