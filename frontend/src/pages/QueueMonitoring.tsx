import { useEffect, useState } from "react";
import { ComposedChart, Area, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell } from "recharts";
import { Layers, AlertTriangle, Server, Network, Activity, Cpu, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import * as api from "@/services/api";
import { theme } from "@/theme/theme";

const brokerNodes = [
  { name: "FIX-Gateway-A", status: "Healthy", load: 45, latency: 12 },
  { name: "FIX-Gateway-B", status: "Healthy", load: 52, latency: 14 },
  { name: "Matching-Engine-1", status: "Warning", load: 88, latency: 45 },
  { name: "MarketData-Egress", status: "Healthy", load: 30, latency: 5 },
];

const queueDistribution = [
  { name: "New Orders", value: 4500, fill: "#3b82f6" },
  { name: "Cancellations", value: 1200, fill: "#8b5cf6" },
  { name: "Amendments", value: 800, fill: "#f59e0b" },
  { name: "Market Data", value: 3200, fill: "#10b981" },
];

export function QueueMonitoring() {
  const [queue, setQueue] = useState<Awaited<ReturnType<typeof api.fetchQueueSeries>>>([]);
  useEffect(() => { void api.fetchQueueSeries().then(setQueue); }, []);

  const data = queue.map(p => ({
    ...p,
    timeLabel: new Date(p.time).toLocaleString(undefined, { hour: "2-digit", minute: "2-digit" }),
    processed: Math.round(p.depth * 0.8),
  }));

  const latest = data.at(-1);
  const isBreached = latest && latest.depth > latest.threshold;

  return (
    <PageFrame title="Queue Monitoring" subtitle="Real-time observability into message brokers, FIX ingress buffers, and matching engine queues">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Layers} iconBg="#3b82f6"
          title="Queue Monitoring & Telemetry"
          subtitle="Broker node health, queue depth vs threshold, and traffic distribution"
          actions={
            <span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: isBreached ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)", color: isBreached ? "#fca5a5" : "#34d399", border: `1px solid ${isBreached ? "rgba(239,68,68,0.3)" : "rgba(16,185,129,0.3)"}` }}>
              {isBreached ? "⚠ Threshold Breached" : "✓ Queue Nominal"}
            </span>
          } />

        <KpiGrid items={[
          { label: "Global Queue Depth", value: latest?.depth.toLocaleString() ?? "—", sub: "12.5k msg/sec ingress", icon: Layers, color: "#3b82f6" },
          { label: "Capacity Headroom", value: latest ? Math.max(0, latest.threshold - latest.depth).toLocaleString() : "—", sub: `${Math.round(((latest?.depth ?? 0) / (latest?.threshold ?? 1)) * 100)}% utilised`, icon: isBreached ? AlertTriangle : Zap, color: isBreached ? "#ef4444" : "#10b981" },
          { label: "Active Brokers", value: "4 / 4", sub: "All nodes healthy", icon: Server, color: "#f97316" },
          { label: "Dead Letter Queue", value: "12", sub: "-3 since last hour", icon: Network, color: "#a78bfa" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
          <DashPanel title="Queue Depth vs Threshold (24h)" icon={Activity} iconColor="#3b82f6">
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gDepth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.brand.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={theme.brand.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gProcessed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} minTickGap={30} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend iconType="plainline" iconSize={14} wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="depth" name="Ingress Queue" stroke={theme.brand.primary} strokeWidth={2} fill="url(#gDepth)" />
                <Area type="monotone" dataKey="processed" name="Processed" stroke="#10b981" strokeWidth={2} fill="url(#gProcessed)" />
                <Line type="stepAfter" dataKey="threshold" name="Critical Threshold" stroke={theme.severity.high} strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </DashPanel>

          <DashPanel title="Traffic Distribution" icon={Network} iconColor="#a78bfa">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={queueDistribution} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4}>
                  {queueDistribution.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 4px", marginTop: 8 }}>
              {queueDistribution.map(q => (
                <div key={q.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: q.fill, flexShrink: 0 }} />
                  <span style={{ color: "var(--le-muted)" }}>{q.name}</span>
                </div>
              ))}
            </div>
          </DashPanel>
        </div>

        <DashPanel title="Node Topology & Backpressure" icon={Cpu} iconColor="#38bdf8" noPad>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                {["Node Component", "Status", "CPU Load", "Avg Latency"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {brokerNodes.map(node => {
                const color = node.status === "Healthy" ? "#10b981" : "#f97316";
                return (
                  <tr key={node.name} style={{ borderBottom: "1px solid var(--le-border)" }}>
                    <td style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>
                      <Cpu size={14} color="var(--le-muted)" /> {node.name}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 10, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />{node.status}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--le-text)", width: 36 }}>{node.load}%</span>
                        <div style={{ width: 80, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.07)" }}>
                          <div style={{ height: "100%", width: `${node.load}%`, background: node.load > 80 ? "#f97316" : "#3b82f6", borderRadius: 3 }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: 12, color: node.latency > 30 ? "#f97316" : "var(--le-text)", fontWeight: 700 }}>{node.latency} ms</td>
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
