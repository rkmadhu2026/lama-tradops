import { useEffect, useState } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { Activity, Cpu, ShieldAlert, Terminal, Zap, Power } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";

function jitter(base: number, pct = 0.06) { return +(base * (1 + (Math.random() - 0.5) * pct)).toFixed(1); }

const EXCHANGES = [
  { code: "NSE", color: "#3b82f6" }, { code: "NFO", color: "#f59e0b" },
  { code: "BSE", color: "#10b981" }, { code: "BFO", color: "#8b5cf6" },
];
const SYSTEMS = [
  { name: "OMS — Order Ingress", status: "WARN", cpu: 62 },
  { name: "API Gateway", status: "OK", cpu: 54 },
  { name: "Risk Management (RMS)", status: "OK", cpu: 38 },
  { name: "Matching Engine (co-lo)", status: "OK", cpu: 29 },
  { name: "Market Data Feed", status: "OK", cpu: 41 },
  { name: "Order Router", status: "CRIT", cpu: 91 },
];
const CBS = [
  { name: "OMS ingress", state: "OPEN", lastTrip: "09:17:22" },
  { name: "API Gateway", state: "CLOSED", lastTrip: "—" },
  { name: "Order Router", state: "HALF", lastTrip: "11:03:41" },
  { name: "RMS", state: "CLOSED", lastTrip: "—" },
];
const BASE_LATENCY: Record<string, number> = { NSE: 42, NFO: 58, BSE: 35, BFO: 61 };
const BASE_SERIES = Array.from({ length: 30 }, (_, i) => ({
  time: new Date(Date.now() - (29 - i) * 60_000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  P50: Math.round(30 + Math.sin(i / 3) * 14 + (i > 25 ? 110 : 0)),
  P99: Math.round(70 + Math.sin(i / 2.5) * 30 + (i > 25 ? 120 : 0)),
}));
const ORDER_SERIES = Array.from({ length: 20 }, (_, i) => ({
  time: `${9 + Math.floor(i / 4)}:${(i % 4) * 15 === 0 ? "00" : (i % 4) * 15}`,
  orders: Math.round(3800 + Math.sin(i) * 900),
  rejections: Math.round(12 + Math.random() * 20),
}));

const STATUS_COLOR: Record<string, string> = { OK: "#10b981", WARN: "#f97316", CRIT: "#ef4444" };
const CB_COLOR: Record<string, string> = { CLOSED: "#10b981", OPEN: "#ef4444", HALF: "#f97316" };

export function MyDashboard() {
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(new Date().toLocaleTimeString());
  const orderRate = jitter(4200, 0.08);
  const rejRate = jitter(0.31, 0.15);

  useEffect(() => {
    const id = setInterval(() => { setTick(n => n + 1); setNow(new Date().toLocaleTimeString()); }, 2500);
    return () => clearInterval(id);
  }, []);

  const exLatency = Object.fromEntries(EXCHANGES.map(e => [e.code, jitter(BASE_LATENCY[e.code])]));

  return (
    <PageFrame title="Personal Terminal" subtitle="Your operational cockpit with live-synchronized telemetry">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Terminal} iconBg="#3b82f6"
          title="Personal Terminal"
          subtitle="fs-mum-indmoney-prod-le · Authenticated Endpoint"
          actions={
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", gap: 16, paddingRight: 16, borderRight: "1px solid rgba(255,255,255,0.1)" }}>
                {[{ label: "PRE-OPEN", done: true }, { label: "MARKET OPEN", active: true }, { label: "POST-CLOSE", done: false }].map(s => (
                  <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: s.active ? "#93c5fd" : "#475569" }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.active ? "#3b82f6" : "#1e293b", border: `1px solid ${s.active ? "#3b82f6" : "#334155"}` }} />
                    {s.label}
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc", fontVariantNumeric: "tabular-nums" }}>{now} <span style={{ fontSize: 11, color: "#64748b" }}>IST</span></span>
            </div>
          } />

        <KpiGrid items={[
          { label: "Ingress Rate", value: `${orderRate.toFixed(0)}`, sub: "req/s", icon: Zap, color: "#3b82f6" },
          { label: "Rejection Rate", value: `${rejRate}%`, sub: rejRate > 0.5 ? "Above threshold" : "Nominal", icon: Activity, color: rejRate > 0.5 ? "#ef4444" : "#10b981" },
          { label: "Active Queue", value: "3,204", sub: "messages", icon: Cpu, color: "#a78bfa" },
          { label: "Active Incidents", value: "2", sub: "1× CRIT · 1× HIGH", icon: ShieldAlert, color: "#ef4444" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr 220px", gap: 14 }}>

          {/* Left col */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <DashPanel title="Live Exchange Ping" icon={Zap} iconColor="#f59e0b">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {EXCHANGES.map(ex => {
                  const lat = exLatency[ex.code];
                  const color = lat > 100 ? "#ef4444" : lat > 60 ? "#f97316" : "#3b82f6";
                  return (
                    <div key={ex.code} style={{ padding: "12px", borderRadius: 8, background: `${color}10`, border: `1px solid ${color}30`, textAlign: "center" }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: "var(--le-muted)", marginBottom: 4, letterSpacing: "0.1em" }}>{ex.code}</div>
                      <div style={{ fontSize: 24, fontWeight: 900, color, fontVariantNumeric: "tabular-nums" }}>{lat}</div>
                      <div style={{ fontSize: 9, color: "var(--le-muted)", marginTop: 2 }}>ms</div>
                    </div>
                  );
                })}
              </div>
            </DashPanel>

            <DashPanel title="Flow Metrics" icon={Activity} iconColor="#38bdf8">
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { label: "Ingress Rate", value: `${orderRate.toFixed(0)} req/s`, color: "var(--le-text)" },
                  { label: "Rejection", value: `${rejRate}%`, color: rejRate > 0.5 ? "#ef4444" : "#3b82f6" },
                  { label: "Active Queue", value: "3,204", color: "#a78bfa" },
                ].map(m => (
                  <div key={m.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 10, borderBottom: "1px solid var(--le-border)" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--le-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{m.label}</span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: m.color, fontVariantNumeric: "tabular-nums" }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </DashPanel>

            <DashPanel title="Breaker States" icon={Power} iconColor="#ef4444">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {CBS.map(cb => {
                  const color = CB_COLOR[cb.state];
                  return (
                    <div key={cb.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 8, background: `${color}08`, border: `1px solid ${color}25` }}>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--le-text)" }}>{cb.name}</div>
                        {cb.state !== "CLOSED" && <div style={{ fontSize: 10, color: "var(--le-muted)", fontFamily: "monospace" }}>{cb.lastTrip}</div>}
                      </div>
                      <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: `${color}20`, color, border: `1px solid ${color}40` }}>{cb.state}</span>
                    </div>
                  );
                })}
              </div>
            </DashPanel>
          </div>

          {/* Center col */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <DashPanel title="Gateway Latency (Live 30m)" icon={Activity} iconColor="#3b82f6"
              action={<div style={{ display: "flex", gap: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: "#93c5fd", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#3b82f6" }} />P50</span>
                <span style={{ fontSize: 10, fontWeight: 800, color: "#fca5a5", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444" }} />P99</span>
              </div>}>
              <ResponsiveContainer width="100%" height={220} key={tick}>
                <AreaChart data={BASE_SERIES} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gP50" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gP99" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} minTickGap={30} />
                  <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <ReferenceLine y={100} stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={1} />
                  <ReferenceLine y={200} stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1} />
                  <Area type="monotone" dataKey="P50" stroke="#3b82f6" fill="url(#gP50)" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Area type="monotone" dataKey="P99" stroke="#ef4444" fill="url(#gP99)" strokeWidth={2} dot={false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </DashPanel>

            <DashPanel title="Order Flow (Intraday)" icon={Zap} iconColor="#10b981">
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={ORDER_SERIES} barGap={4} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} minTickGap={30} />
                  <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="orders" fill="#3b82f6" radius={[3, 3, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="rejections" fill="#f59e0b" radius={[3, 3, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </DashPanel>
          </div>

          {/* Right col */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <DashPanel title="Topology Health" icon={Cpu} iconColor="#a78bfa" noPad>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                    {["Node", "CPU", "State"].map(h => (
                      <th key={h} style={{ padding: "8px 12px", fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SYSTEMS.map(s => {
                    const color = STATUS_COLOR[s.status];
                    return (
                      <tr key={s.name} style={{ borderBottom: "1px solid var(--le-border)" }}>
                        <td style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: "var(--le-text)", maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</td>
                        <td style={{ padding: "10px 12px", fontSize: 11, fontWeight: 800, color: "var(--le-muted)" }}>{s.cpu}%</td>
                        <td style={{ padding: "10px 12px" }}>
                          <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: `${color}15`, color, border: `1px solid ${color}30` }}>{s.status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </DashPanel>

            <DashPanel title="Active Incidents" icon={ShieldAlert} iconColor="#ef4444"
              action={<span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 10, background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>2</span>}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { id: "INC-2026-0142", sev: "CRIT", title: "OMS Order Router Timeout Spike >200ms", exchange: "NSE", age: "T+220m", color: "#ef4444" },
                  { id: "INC-2026-0138", sev: "HIGH", title: "API Gateway CPU Exhaustion Warning", exchange: "NFO", age: "T+18m", color: "#f97316" },
                ].map(inc => (
                  <div key={inc.id} style={{ padding: "12px", borderRadius: 8, background: `${inc.color}08`, border: `1px solid ${inc.color}25`, cursor: "pointer" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, color: inc.color, fontFamily: "monospace" }}>{inc.id}</span>
                      <span style={{ fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 4, background: `${inc.color}20`, color: inc.color, border: `1px solid ${inc.color}40` }}>{inc.sev}</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--le-text)", marginBottom: 6, lineHeight: 1.4 }}>{inc.title}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--le-muted)" }}>
                      <span>{inc.exchange}</span>
                      <span style={{ fontFamily: "monospace" }}>{inc.age}</span>
                    </div>
                  </div>
                ))}
              </div>
            </DashPanel>
          </div>
        </div>
      </motion.div>
    </PageFrame>
  );
}
