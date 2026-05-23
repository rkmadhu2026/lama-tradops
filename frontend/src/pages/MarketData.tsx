import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Radio, AlertTriangle, Activity, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { mktLagData } from "@/services/mockTradingData";

const feeds = [
  { feed: "NSE EQ", proto: "UDP Multicast", group: "239.1.1.1:9000", lag: "12ms", pktLoss: "0%",    status: "UP" },
  { feed: "NSE FO", proto: "UDP Multicast", group: "239.1.1.2:9001", lag: "18ms", pktLoss: "0.01%", status: "UP" },
  { feed: "BSE EQ", proto: "TCP",           group: "172.16.0.1:7001", lag: "9ms",  pktLoss: "0%",    status: "UP" },
  { feed: "NFO",    proto: "UDP Multicast", group: "239.1.1.3:9002", lag: "—",     pktLoss: "—",     status: "DOWN" },
  { feed: "MCX",    proto: "TCP",           group: "172.16.0.2:7002", lag: "22ms", pktLoss: "0%",    status: "UP" },
];

const S_COLOR: Record<string, string> = { UP: "#10b981", DOWN: "#ef4444" };

export function MarketData() {
  const downFeeds = feeds.filter(f => f.status === "DOWN").length;

  return (
    <PageFrame title="Market Data Telemetry" subtitle="Exchange tick data feeds and multicast group health">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Radio} iconBg="#0891b2"
          title="Market Data Telemetry"
          subtitle="Exchange tick data feeds · Multicast group health · Feed lag monitoring"
          actions={downFeeds > 0
            ? <span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>⚠ {downFeeds} Feed DOWN</span>
            : <span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>✓ All Feeds Nominal</span>
          } />

        <KpiGrid items={[
          { label: "NSE EQ Feed Lag", value: "12ms", sub: "Target: <20ms", icon: Radio, color: "#10b981" },
          { label: "NFO Feed Lag",    value: "18ms", sub: "Target: <20ms", icon: Radio, color: "#f59e0b" },
          { label: "BSE Feed Lag",    value: "9ms",  sub: "Target: <20ms", icon: Zap,   color: "#10b981" },
          { label: "Feed Disconnects", value: String(downFeeds), sub: "NFO — 09:28", icon: AlertTriangle, color: downFeeds > 0 ? "#ef4444" : "#10b981" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
          <DashPanel title="Market Data Latency (ms) — Last 10 min" icon={Activity} iconColor="#0891b2">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={mktLagData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gMkt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0891b2" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="v" name="Lag (ms)" stroke="#0891b2" fill="url(#gMkt)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </DashPanel>

          <DashPanel title="Feed Status" icon={Radio} iconColor="#38bdf8" noPad>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                  {["Feed", "Lag", "Loss", "State"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeds.map(f => {
                  const color = S_COLOR[f.status];
                  return (
                    <tr key={f.feed} style={{ borderBottom: "1px solid var(--le-border)" }}>
                      <td style={{ padding: "12px" }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "var(--le-text)", textTransform: "uppercase" }}>{f.feed}</div>
                        <div style={{ fontSize: 9, color: "var(--le-muted)", marginTop: 2 }}>{f.proto}</div>
                      </td>
                      <td style={{ padding: "12px", fontSize: 12, fontWeight: 700, color: "var(--le-text)", fontVariantNumeric: "tabular-nums" }}>{f.lag}</td>
                      <td style={{ padding: "12px", fontSize: 11, color: "var(--le-muted)", fontVariantNumeric: "tabular-nums" }}>{f.pktLoss}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                          <span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />{f.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DashPanel>
        </div>
      </motion.div>
    </PageFrame>
  );
}
