import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Globe, Wifi, AlertTriangle, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { rttData } from "@/services/mockTradingData";

const RTT_KPIS = [
  { label: "NSE RTT", value: "0.82ms", sub: "Target: <2ms", color: "#10b981", ok: true },
  { label: "BSE RTT", value: "1.14ms", sub: "Target: <2ms", color: "#10b981", ok: true },
  { label: "NFO RTT", value: "0.94ms", sub: "Target: <2ms", color: "#10b981", ok: true },
  { label: "MCX RTT", value: "1.82ms", sub: "Approaching limit", color: "#f59e0b", ok: false },
];

const COLO_NODES = [
  { name: "NSE Co-lo Mumbai-1", ip: "10.1.1.10", rtt: "0.82ms", jitter: "0.04ms", status: "OK" },
  { name: "BSE Co-lo Mumbai-2", ip: "10.1.2.10", rtt: "1.14ms", jitter: "0.07ms", status: "OK" },
  { name: "NFO Co-lo Mumbai-1", ip: "10.1.1.11", rtt: "0.94ms", jitter: "0.05ms", status: "OK" },
  { name: "MCX Co-lo Chennai",  ip: "10.2.1.10", rtt: "1.82ms", jitter: "0.18ms", status: "WARN" },
];

const S_COLOR: Record<string, string> = { OK: "#10b981", WARN: "#f59e0b", DOWN: "#ef4444" };

export function ExchangeRTT() {
  return (
    <PageFrame title="Exchange RTT" subtitle="Round Trip Time latency to major exchanges">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Globe} iconBg="#3b82f6"
          title="Exchange RTT Monitor"
          subtitle="Round-trip latency to NSE, BSE, NFO, MCX co-location nodes"
          actions={
            <span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(245,158,11,0.15)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.3)" }}>
              ⚠ MCX approaching 2ms limit
            </span>
          } />

        <KpiGrid items={RTT_KPIS.map(k => ({ label: k.label, value: k.value, sub: k.sub, icon: k.ok ? Wifi : AlertTriangle, color: k.color }))} />

        <DashPanel title="Exchange RTT Trends (ms) — Last 10 min" icon={Activity} iconColor="#3b82f6"
          action={
            <div style={{ display: "flex", gap: 16 }}>
              {[{ l: "NSE", c: "#3b82f6" }, { l: "BSE", c: "#a855f7" }, { l: "NFO", c: "#0891b2" }].map(e => (
                <span key={e.l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, color: e.c }}>
                  <span style={{ width: 20, height: 2, background: e.c, display: "inline-block", borderRadius: 2 }} />{e.l}
                </span>
              ))}
            </div>
          }>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={rttData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <ReferenceLine y={2} stroke="#ef4444" strokeDasharray="5 3" label={{ value: "SLA 2ms", fill: "#ef4444", fontSize: 9 }} />
              <Line dataKey="NSE" stroke="#3b82f6" strokeWidth={2} dot={false} name="NSE" />
              <Line dataKey="BSE" stroke="#a855f7" strokeWidth={2} dot={false} name="BSE" />
              <Line dataKey="NFO" stroke="#0891b2" strokeWidth={2} dot={false} name="NFO" />
            </LineChart>
          </ResponsiveContainer>
        </DashPanel>

        <DashPanel title="Co-lo Node Detail" icon={Globe} iconColor="#38bdf8" noPad>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                {["Node", "IP", "RTT", "Jitter", "Status"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COLO_NODES.map(n => {
                const color = S_COLOR[n.status];
                return (
                  <tr key={n.name} style={{ borderBottom: "1px solid var(--le-border)" }}>
                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>{n.name}</td>
                    <td style={{ padding: "14px 16px", fontSize: 12, fontFamily: "monospace", color: "var(--le-muted)" }}>{n.ip}</td>
                    <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 800, color: n.status === "WARN" ? "#f59e0b" : "var(--le-text)" }}>{n.rtt}</td>
                    <td style={{ padding: "14px 16px", fontSize: 12, color: "var(--le-muted)" }}>{n.jitter}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 10, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />{n.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DashPanel>
      </motion.div>
    </PageFrame>
  );
}
