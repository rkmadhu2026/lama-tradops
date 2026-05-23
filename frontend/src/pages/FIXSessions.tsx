import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Wifi, AlertTriangle, XCircle, Activity, Server } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { fixLatData, fixSessions } from "@/services/mockTradingData";

export function FIXSessions() {
  return (
    <PageFrame title="FIX Connectivity" subtitle="Financial Information eXchange (FIX) session health">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        
        <HeroBanner icon={Wifi} iconBg="#10b981"
          title="FIX Connectivity Monitor"
          subtitle="Financial Information eXchange (FIX) — live sessions, sequence numbers and reject telemetry"
          actions={
            <span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(245,158,11,0.15)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.3)" }}>
              ⚠ 1 session DOWN · 1 degraded
            </span>
          } />

        <KpiGrid items={[
          { label: "Active Sessions", value: "4", sub: "of 6 configured", icon: Wifi, color: "#10b981" },
          { label: "Degraded Sessions", value: "1", sub: "NSE_FIX_02", icon: AlertTriangle, color: "#f59e0b" },
          { label: "Down Sessions", value: "1", sub: "BFO_FIX_01", icon: XCircle, color: "#ef4444" },
          { label: "Total Rejects (1h)", value: "51", sub: "Across all sessions", icon: Activity, color: "#ef4444" },
        ]} />

        <DashPanel title="FIX Latency Trend (ms)" icon={Activity} iconColor="#3b82f6"
          action={<span style={{ fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 20, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#fbbf24" }}>DEGRADED</span>}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={fixLatData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="v" name="Latency (ms)" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </DashPanel>

        <DashPanel title="Session Details" icon={Server} iconColor="#38bdf8" noPad>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                {["Session ID", "Host", "Status", "Latency", "Seq In", "Seq Out", "Rejects", "HB"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fixSessions.map(s => {
                const isDown = s.status === "DOWN";
                const isWarn = s.status === "DEGRADED";
                const color = isDown ? "#ef4444" : isWarn ? "#f59e0b" : "#10b981";
                const hbColor = s.hb === "FAIL" ? "#ef4444" : s.hb === "WARN" ? "#f59e0b" : "#10b981";
                return (
                  <tr key={s.id} style={{ borderBottom: "1px solid var(--le-border)" }}>
                    <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 800, color: "var(--le-text)", fontFamily: "monospace" }}>{s.id}</td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--le-muted)", fontFamily: "monospace" }}>{s.host}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />{s.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 700, color: isDown ? "var(--le-muted)" : s.lat.startsWith("3") ? "#ef4444" : "#10b981", fontVariantNumeric: "tabular-nums" }}>{s.lat}</td>
                    <td style={{ padding: "12px 16px", fontSize: 11, color: "var(--le-muted)", fontFamily: "monospace", fontVariantNumeric: "tabular-nums" }}>{s.seqIn.toLocaleString()}</td>
                    <td style={{ padding: "12px 16px", fontSize: 11, color: "var(--le-muted)", fontFamily: "monospace", fontVariantNumeric: "tabular-nums" }}>{s.seqOut.toLocaleString()}</td>
                    <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 700, color: s.rej > 10 ? "#ef4444" : s.rej > 0 ? "#f59e0b" : "#10b981", fontVariantNumeric: "tabular-nums" }}>{s.rej}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: `${hbColor}15`, color: hbColor, border: `1px solid ${hbColor}30` }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: hbColor }} />{s.hb}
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
