import { Info, Zap, CheckCircle, Activity, AlertTriangle, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { TooltipValueType } from "recharts";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { lamaMetrics } from "@/services/mockTradingData";

const barData = lamaMetrics.map(m => ({
  api: m.api,
  util: Math.round((parseFloat(m.p99) / parseFloat(m.thr)) * 100),
  ok: m.ok,
}));

export function LatencyDashboard() {
  return (
    <PageFrame title="LAMA Monitor" subtitle="NSE Latency And Market Access Compliance">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={TrendingUp} iconBg="#3b82f6"
          title="LAMA Latency Monitor"
          subtitle="NSE Latency And Market Access — API compliance dashboard"
          actions={<span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>✓ All APIs within threshold</span>}>
          <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", fontSize: 12, color: "#93c5fd", fontWeight: 600 }}>
            <Info size={13} style={{ display: "inline", marginRight: 6 }} />
            NSE LAMA compliance — all APIs must meet <strong>p99 ≤ NSE threshold</strong>. Data uploads due monthly.
          </div>
        </HeroBanner>

        <KpiGrid items={[
          { label: "Total API RPS", value: "23,294", sub: "Across all endpoints", icon: Zap, color: "#3b82f6" },
          { label: "Within Threshold", value: "4 / 5", sub: "1 approaching limit", icon: CheckCircle, color: "#10b981" },
          { label: "System p99", value: "8.1ms", sub: "Best: /rms/check 2.9ms", icon: Activity, color: "#f97316" },
          { label: "Threshold Breaches", value: "0", sub: "Last 30 days", icon: AlertTriangle, color: "#10b981" },
        ]} />

        <DashPanel title="API p99 Utilisation vs Threshold" icon={TrendingUp} iconColor="#3b82f6">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <XAxis dataKey="api" tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <YAxis unit="%" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} domain={[0, 120]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value: TooltipValueType | undefined) => [`${value ?? ""}%`, "Utilisation"]} />
              <Bar dataKey="util" radius={[4, 4, 0, 0]}>
                {barData.map((d, i) => <Cell key={i} fill={d.util > 80 ? "#f97316" : "#3b82f6"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </DashPanel>

        <DashPanel title="API Latency vs NSE Threshold" icon={Activity} iconColor="#10b981"
          action={<span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, fontWeight: 800, color: "#38bdf8" }}><span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6" }} />Real-time</span>}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                  {["API Endpoint", "Req/sec", "p50", "p95", "p99", "Threshold", "Utilisation", "Status"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lamaMetrics.map(m => {
                  const pct = Math.round((parseFloat(m.p99) / parseFloat(m.thr)) * 100);
                  const isWarn = pct > 80;
                  return (
                    <tr key={m.api} style={{ borderBottom: "1px solid var(--le-border)" }}>
                      <td style={{ padding: "12px", fontFamily: "monospace", fontWeight: 800, color: "#93c5fd", fontSize: 13 }}>{m.api}</td>
                      <td style={{ padding: "12px", color: "var(--le-muted)", fontSize: 12 }}>{m.rps.toLocaleString()}</td>
                      <td style={{ padding: "12px", color: "#34d399", fontSize: 12 }}>{m.p50}</td>
                      <td style={{ padding: "12px", color: "var(--le-text)", fontSize: 12 }}>{m.p95}</td>
                      <td style={{ padding: "12px", fontWeight: 800, color: isWarn ? "#f97316" : "var(--le-text)", fontSize: 12 }}>{m.p99}</td>
                      <td style={{ padding: "12px", color: "var(--le-muted)", fontSize: 12 }}>{m.thr}</td>
                      <td style={{ padding: "12px", minWidth: 150 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.07)" }}>
                            <div style={{ height: "100%", width: `${pct}%`, background: isWarn ? "#f97316" : "#3b82f6", borderRadius: 3 }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 800, color: isWarn ? "#f97316" : "var(--le-muted)", width: 36 }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: m.ok ? "rgba(16,185,129,0.1)" : "rgba(249,115,22,0.1)", color: m.ok ? "#34d399" : "#fb923c", border: `1px solid ${m.ok ? "rgba(16,185,129,0.3)" : "rgba(249,115,22,0.3)"}` }}>
                          {m.ok ? "Healthy" : "Warning"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </DashPanel>
      </motion.div>
    </PageFrame>
  );
}
