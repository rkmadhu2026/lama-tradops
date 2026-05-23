import { useState, useEffect } from "react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Zap, Activity, AlertTriangle, Wifi, Shield, BarChart2, HardDrive, CheckCircle, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { ordersData, rttData, incidents, fixSessions } from "@/services/mockTradingData";

const SEV_COLOR: Record<string, string> = { P1: "#ef4444", P2: "#f97316", P3: "#eab308", P4: "#3b82f6" };
const STATE_COLOR: Record<string, string> = { Investigating: "#3b82f6", Mitigated: "#eab308", Resolved: "#10b981" };

export function OverviewDashboard() {
  const [live, setLive] = useState({ orders: 4272, lat: 1.1, rtt: 0.9, lag: 19 });
  useEffect(() => {
    const id = setInterval(() => setLive({
      orders: Math.floor(3900 + Math.random() * 900),
      lat: +(0.9 + Math.random() * 0.5).toFixed(2),
      rtt: +(0.7 + Math.random() * 0.4).toFixed(2),
      lag: Math.floor(10 + Math.random() * 15),
    }), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <PageFrame title="Global Overview" subtitle="Real-time multi-exchange trading telemetry and system health">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Hero Banner */}
        <HeroBanner
          icon={Globe} iconBg="#3b82f6"
          title="Global Overview"
          subtitle={`Executive Cockpit · ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`}
          actions={
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 20, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", animation: "pulse 1s infinite" }} />
                <span style={{ fontSize: 12, fontWeight: 800, color: "#fca5a5" }}>2 P1/P2 Active</span>
              </div>
              <button style={{ padding: "8px 18px", borderRadius: 8, fontSize: 13, fontWeight: 700, background: "#f97316", border: "none", color: "#fff", cursor: "pointer" }}>
                View RCA →
              </button>
            </>
          }
        >
          <div style={{ marginTop: 14, padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", fontSize: 13, fontWeight: 700, color: "#fca5a5" }}>
            ⚠ 2 active P1/P2 incidents detected · <span style={{ textDecoration: "underline" }}>NFO FIX reject rate 8.3%</span> · BFO session DOWN
          </div>
        </HeroBanner>

        {/* KPIs */}
        <KpiGrid items={[
          { label: "Orders / sec", value: live.orders.toLocaleString(), sub: "NSE + BSE + NFO", icon: Zap, color: "#3b82f6", trend: "-3.2%" },
          { label: "OMS Latency p95", value: `${live.lat}ms`, sub: "Target: <5ms", icon: Activity, color: "#10b981", trend: "+1.4%" },
          { label: "NSE RTT avg", value: `${live.rtt}ms`, sub: "Last 5 min", icon: Wifi, color: "#a78bfa", trend: "-0.8%" },
          { label: "Active Incidents", value: "4", sub: "2× P1 · 2× P3", icon: AlertTriangle, color: "#ef4444" },
          { label: "FIX Sessions", value: "5 / 6", sub: "1 degraded (NFO)", icon: Shield, color: "#38bdf8" },
          { label: "Market Data Lag", value: `${live.lag}ms`, sub: "NSE EQ feed", icon: BarChart2, color: "#3b82f6", trend: "-5%" },
          { label: "Margin Utilisation", value: "67%", sub: "Avg across clients", icon: HardDrive, color: "#f97316", trend: "+2.1%" },
          { label: "NSE Compliance", value: "94%", sub: "2 items pending", icon: CheckCircle, color: "#10b981" },
        ]} />

        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
          <DashPanel title="Orders / Second (10m)" icon={Zap} iconColor="#3b82f6"
            action={<span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>SYSTEM NOMINAL</span>}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={ordersData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="v" name="Orders/s" stroke="#3b82f6" fill="url(#gOrders)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </DashPanel>

          <DashPanel title="Exchange RTT (ms)" icon={Wifi} iconColor="#a78bfa">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={rttData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} interval={3} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line dataKey="NSE" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line dataKey="BSE" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line dataKey="NFO" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </DashPanel>
        </div>

        {/* Bottom row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {/* Active Incidents */}
          <DashPanel title="Active Incidents" icon={AlertTriangle} iconColor="#ef4444" accentTop="#ef4444" noPad>
            {incidents.map(inc => (
              <div key={inc.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid var(--le-border)" }}>
                <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: `${SEV_COLOR[inc.sev]}15`, color: SEV_COLOR[inc.sev], border: `1px solid ${SEV_COLOR[inc.sev]}30` }}>{inc.sev}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inc.title}</div>
                  <div style={{ fontSize: 11, color: "var(--le-muted)", marginTop: 2 }}>{inc.mod} · {inc.age} · {inc.owner}</div>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 10, background: `${STATE_COLOR[inc.state] ?? "#64748b"}15`, color: STATE_COLOR[inc.state] ?? "#64748b" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATE_COLOR[inc.state] ?? "#64748b" }} />
                  {inc.state}
                </span>
              </div>
            ))}
          </DashPanel>

          {/* FIX Session Health */}
          <DashPanel title="FIX Session Health" icon={Shield} iconColor="#38bdf8" noPad>
            {fixSessions.map(s => {
              const color = s.status === "DOWN" ? "#ef4444" : s.status === "DEGRADED" ? "#f97316" : "#10b981";
              return (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid var(--le-border)" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)", fontFamily: "monospace" }}>{s.id}</div>
                    <div style={{ fontSize: 11, color: "var(--le-muted)", marginTop: 2 }}>{s.host}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: s.status === "DOWN" ? "var(--le-muted)" : s.lat.startsWith("3") ? "#ef4444" : "var(--le-text)" }}>{s.lat}</div>
                    {s.rej > 0 && <div style={{ fontSize: 11, fontWeight: 800, color: "#ef4444" }}>{s.rej} rej</div>}
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: `${color}15`, color, border: `1px solid ${color}30` }}>{s.status}</span>
                </div>
              );
            })}
          </DashPanel>
        </div>

      </motion.div>
    </PageFrame>
  );
}
