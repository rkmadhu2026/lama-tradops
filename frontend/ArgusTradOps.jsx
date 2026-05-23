import { useState, useEffect } from "react";
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  Activity, AlertTriangle, Bell, Bot, CheckCircle, Clock,
  Database, Eye, FileText, Globe, HardDrive, LayoutDashboard,
  Monitor, Radio, RefreshCw, Server, Settings, Shield,
  Wifi, XCircle, Zap, BarChart2, TrendingUp, TrendingDown,
  Info, Users, Lock, Package,
} from "lucide-react";

// ─── STATIC MOCK DATA ────────────────────────────────────────────────────────
const ts = (n, base, spread, key) =>
  Array.from({ length: n }, (_, i) => ({
    t: `${9 + Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, "0")}`,
    [key]: +(base + (Math.random() - 0.5) * spread).toFixed(2),
  }));

const ordersData  = ts(20, 4300, 900, "v");
const omsLatData  = ts(20, 1.3, 0.7, "v");
const fixLatData  = ts(20, 0.9, 0.5, "v");
const mktLagData  = ts(20, 14,  9,   "v");
const marginData  = ts(20, 67,  14,  "v");

const rttData = Array.from({ length: 20 }, (_, i) => ({
  t: `${9 + Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, "0")}`,
  NSE: +(0.82 + Math.random() * 0.4).toFixed(2),
  BSE: +(1.14 + Math.random() * 0.5).toFixed(2),
  NFO: +(0.96 + Math.random() * 0.4).toFixed(2),
}));

const fixSessions = [
  { id: "NSE_FIX_01", host: "10.1.1.10", status: "UP",       lat: "0.82ms", seqIn: 182934, seqOut: 182891, rej: 3,  hb: "OK"   },
  { id: "NSE_FIX_02", host: "10.1.1.11", status: "UP",       lat: "0.91ms", seqIn: 98234,  seqOut: 98201,  rej: 1,  hb: "OK"   },
  { id: "BSE_FIX_01", host: "10.1.2.10", status: "UP",       lat: "1.21ms", seqIn: 45123,  seqOut: 45100,  rej: 0,  hb: "OK"   },
  { id: "NFO_FIX_01", host: "10.1.3.10", status: "DEGRADED", lat: "3.84ms", seqIn: 22012,  seqOut: 21998,  rej: 47, hb: "WARN" },
  { id: "MCX_FIX_01", host: "10.1.4.10", status: "UP",       lat: "1.05ms", seqIn: 11240,  seqOut: 11231,  rej: 0,  hb: "OK"   },
  { id: "BFO_FIX_01", host: "10.1.5.10", status: "DOWN",     lat: "—",      seqIn: 0,      seqOut: 0,      rej: 0,  hb: "FAIL" },
];

const incidents = [
  { id: "INC-0931", sev: "P1", title: "NFO FIX session high reject rate",      mod: "FIX Engine",   state: "Investigating", age: "14m", owner: "Arugs" },
  { id: "INC-0930", sev: "P2", title: "NSE EQ market data feed lag >50ms",     mod: "Market Data",  state: "Mitigated",     age: "41m", owner: "Ravi"  },
  { id: "INC-0929", sev: "P2", title: "OMS queue depth spike to 1,200",        mod: "OMS",          state: "Resolved",      age: "2h",  owner: "Priya" },
  { id: "INC-0928", sev: "P3", title: "BFO FIX session disconnected",          mod: "FIX Engine",   state: "Investigating", age: "3h",  owner: "Arugs" },
];

const lamaMetrics = [
  { api: "/orders",    rps: 4521,  p50: "0.8ms",  p95: "3.2ms", p99: "8.1ms",  thr: "10ms", ok: true  },
  { api: "/quotes",    rps: 12840, p50: "0.4ms",  p95: "1.8ms", p99: "4.2ms",  thr: "5ms",  ok: true  },
  { api: "/positions", rps: 891,   p50: "1.2ms",  p95: "5.1ms", p99: "12.4ms", thr: "15ms", ok: false },
  { api: "/rms/check", rps: 4521,  p50: "0.3ms",  p95: "1.2ms", p99: "2.9ms",  thr: "5ms",  ok: true  },
  { api: "/fix/route", rps: 4521,  p50: "0.1ms",  p95: "0.8ms", p99: "1.9ms",  thr: "3ms",  ok: true  },
];

const complianceData = [
  { section: "System Audit",    item: "Server inventory updated",           status: "PASS",    freq: "Monthly",   last: "May 01" },
  { section: "System Audit",    item: "Capacity report submitted to NSE",   status: "PASS",    freq: "Monthly",   last: "May 01" },
  { section: "Cyber Audit",     item: "VAPT report submitted",             status: "PASS",    freq: "Annual",    last: "Jan 15" },
  { section: "Cyber Audit",     item: "ATR closure confirmation",           status: "PENDING", freq: "Jun 30",    last: "—"      },
  { section: "LAMA",            item: "LAMA metrics uploaded to NSE portal",status: "PASS",    freq: "Monthly",   last: "May 01" },
  { section: "LAMA",            item: "API threshold review",               status: "WARN",    freq: "Quarterly", last: "Feb 28" },
  { section: "Glitch Reporting",item: "Trading glitch report",              status: "PASS",    freq: "On-event",  last: "Apr 22" },
  { section: "DR / BCP",        item: "DR drill conducted",                 status: "PASS",    freq: "Quarterly", last: "Apr 01" },
  { section: "DR / BCP",        item: "RTO / RPO validation",              status: "PASS",    freq: "Quarterly", last: "Apr 01" },
];

const rcaSteps = [
  { t: "09:31:14", txt: "Alert fired: NFO FIX reject rate >5%  (current: 8.3%)",                              kind: "alert"       },
  { t: "09:31:15", txt: "Correlated with: NFO latency spike at 09:29:22 (3.84ms vs baseline 0.9ms)",          kind: "correlation" },
  { t: "09:31:16", txt: "Scanning deployment history — 0 deployments in last 2 h",                            kind: "scan"        },
  { t: "09:31:17", txt: "Kubernetes events: 1 pod restart on fix-engine-nfo at 09:28:55",                     kind: "k8s"         },
  { t: "09:31:18", txt: "Log analysis: 47 FIX 35=3 Reject msgs (58=Invalid price tick)",                      kind: "logs"        },
  { t: "09:31:19", txt: "ROOT CAUSE: NFO tick-size rule change (09:15) not reflected in price-validator",     kind: "rca"         },
  { t: "09:31:20", txt: "RECOMMENDATION: Deploy price-validator:v2.4.1 with updated NFO tick tables",         kind: "fix"         },
];

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  navy:    "#0c1a3a",
  navyHov: "#162447",
  blue:    "#1a6ef7",
  purple:  "#7c3aed",
  teal:    "#0891b2",
  green:   "#059669",
  red:     "#dc2626",
  amber:   "#d97706",
  bg:      "#f0f4f8",
  surface: "#ffffff",
  border:  "#e2e8f0",
  text:    "#0f172a",
  muted:   "#64748b",
  faint:   "#94a3b8",
};

// ─── UTIL COMPONENTS ─────────────────────────────────────────────────────────
const STATUS_MAP = {
  UP:       { bg: "#d1fae5", fg: "#065f46", dot: C.green  },
  OK:       { bg: "#d1fae5", fg: "#065f46", dot: C.green  },
  PASS:     { bg: "#d1fae5", fg: "#065f46", dot: C.green  },
  DEGRADED: { bg: "#fef3c7", fg: "#92400e", dot: C.amber  },
  WARN:     { bg: "#fef3c7", fg: "#92400e", dot: C.amber  },
  DOWN:     { bg: "#fee2e2", fg: "#991b1b", dot: C.red    },
  FAIL:     { bg: "#fee2e2", fg: "#991b1b", dot: C.red    },
  PENDING:  { bg: "#e0e7ff", fg: "#3730a3", dot: "#6366f1"},
  Mitigated:{ bg: "#fef3c7", fg: "#92400e", dot: C.amber  },
  Investigating:{ bg: "#fee2e2", fg: "#991b1b", dot: C.red},
  Resolved: { bg: "#d1fae5", fg: "#065f46", dot: C.green  },
};
const SEV_MAP = {
  P1: { bg: "#fee2e2", fg: "#991b1b" },
  P2: { bg: "#fef3c7", fg: "#92400e" },
  P3: { bg: "#e0e7ff", fg: "#3730a3" },
  P4: { bg: "#f1f5f9", fg: "#475569" },
};

const Badge = ({ label }) => {
  const m = STATUS_MAP[label] || STATUS_MAP.PENDING;
  return (
    <span style={{ background: m.bg, color: m.fg, padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: m.dot }} />
      {label}
    </span>
  );
};

const SevBadge = ({ s }) => {
  const m = SEV_MAP[s] || SEV_MAP.P4;
  return <span style={{ background: m.bg, color: m.fg, padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700 }}>{s}</span>;
};

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#0f172a", color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: 12, border: "1px solid #1e293b" }}>
      <div style={{ color: C.faint, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.stroke || "#fff", fontWeight: 600 }}>{p.name ?? "value"}: {p.value}</div>
      ))}
    </div>
  );
};

const KPI = ({ icon: Icon, label, value, sub, trend, accent = C.blue }) => (
  <div style={{ background: C.surface, borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}`, display: "flex", gap: 14, alignItems: "flex-start" }}>
    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${accent}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={18} color={accent} />
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: C.text, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.faint, marginTop: 4 }}>{sub}</div>}
    </div>
    {trend != null && (
      <div style={{ fontSize: 12, fontWeight: 700, color: trend < 0 ? C.green : C.red, display: "flex", alignItems: "center", gap: 2 }}>
        {trend < 0 ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
        {Math.abs(trend)}%
      </div>
    )}
  </div>
);

const Card = ({ title, badge, height = 220, children }) => (
  <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: C.text }}>{title}</span>
      {badge}
    </div>
    <div style={{ height }}>{children}</div>
  </div>
);

const Table = ({ cols, rows, rowKey }) => (
  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
    <thead>
      <tr style={{ borderBottom: `1px solid ${C.border}` }}>
        {cols.map(c => <th key={c} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 600, fontSize: 11 }}>{c}</th>)}
      </tr>
    </thead>
    <tbody>
      {rows.map((r, i) => (
        <tr key={rowKey ? r[rowKey] : i} style={{ borderBottom: `1px solid #f8fafc`, background: i % 2 ? "#fafbfc" : C.surface }}>
          {r.__cells.map((cell, j) => <td key={j} style={{ padding: "10px 12px" }}>{cell}</td>)}
        </tr>
      ))}
    </tbody>
  </table>
);

const axProps = { tick: { fontSize: 10, fill: C.faint }, tickLine: false, axisLine: false };
const gridProps = { stroke: "#f1f5f9", strokeDasharray: "3 3" };

// ─── PAGES ───────────────────────────────────────────────────────────────────
const OverviewPage = ({ live }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, padding: "11px 16px", display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#92400e", fontWeight: 500 }}>
      <AlertTriangle size={14} color={C.amber} />
      2 active P1/P2 incidents · NFO FIX reject rate 8.3% · BFO session DOWN
      <span style={{ marginLeft: "auto", color: "#b45309", fontWeight: 700, cursor: "pointer" }}>View Incidents →</span>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Zap}          label="Orders / sec"      value={live.orders}         sub="NSE + BSE + NFO"       trend={-3.2}  accent={C.blue}   />
      <KPI icon={Activity}     label="OMS Latency p95"   value={`${live.lat}ms`}     sub="Target: <5ms"          trend={1.4}   accent={C.purple} />
      <KPI icon={Wifi}         label="NSE RTT avg"       value={`${live.rtt}ms`}     sub="Last 5 min"            trend={-0.8}  accent={C.teal}   />
      <KPI icon={AlertTriangle}label="Active Incidents"  value="4"                   sub="2× P1 · 2× P3"                       accent={C.red}    />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Shield}       label="FIX Sessions"      value="5 / 6"              sub="1 degraded (NFO)"                     accent={C.green}  />
      <KPI icon={BarChart2}    label="Market Data Lag"   value={`${live.lag}ms`}    sub="NSE EQ feed"           trend={-5}    accent={C.teal}   />
      <KPI icon={HardDrive}    label="Margin Utilisation"value="67%"                sub="Avg across clients"    trend={2.1}   accent={C.purple} />
      <KPI icon={CheckCircle}  label="NSE Compliance"    value="94%"                sub="2 items pending"                      accent={C.green}  />
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
      <Card title="Orders / Second — Last 10 min" badge={<Badge label="OK" />}>
        <ResponsiveContainer>
          <AreaChart data={ordersData}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="t" {...axProps} />
            <YAxis {...axProps} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="v" name="Orders/s" stroke={C.blue} fill="#dbeafe" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <Card title="Exchange RTT (ms)">
        <ResponsiveContainer>
          <LineChart data={rttData}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="t" {...axProps} />
            <YAxis {...axProps} />
            <Tooltip content={<Tip />} />
            <Line dataKey="NSE" stroke={C.blue}   strokeWidth={2} dot={false} name="NSE" />
            <Line dataKey="BSE" stroke={C.purple} strokeWidth={2} dot={false} name="BSE" />
            <Line dataKey="NFO" stroke={C.teal}   strokeWidth={2} dot={false} name="NFO" />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 12 }}>Active Incidents</div>
        {incidents.map(inc => (
          <div key={inc.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid #f8fafc` }}>
            <SevBadge s={inc.sev} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{inc.title}</div>
              <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{inc.mod} · {inc.age} · {inc.owner}</div>
            </div>
            <Badge label={inc.state} />
          </div>
        ))}
      </div>
      <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 12 }}>FIX Session Health</div>
        {fixSessions.map(s => (
          <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid #f8fafc` }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_MAP[s.status]?.dot || C.faint, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>{s.id}</div>
              <div style={{ fontSize: 10, color: C.faint }}>{s.host}</div>
            </div>
            <div style={{ textAlign: "right", marginRight: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: s.lat === "—" ? C.faint : s.lat.startsWith("3") ? C.red : C.text }}>{s.lat}</div>
              {s.rej > 0 && <div style={{ fontSize: 10, color: C.red }}>{s.rej} rej</div>}
            </div>
            <Badge label={s.status} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const OMSPage = ({ live }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Zap}          label="Orders / sec"    value={live.orders}      sub="Live"              trend={-3.2}  accent={C.blue}   />
      <KPI icon={Activity}     label="OMS Latency p95" value={`${live.lat}ms`}  sub="Target: <5ms"      trend={1.1}   accent={C.purple} />
      <KPI icon={AlertTriangle}label="Queue Depth"     value="234"              sub="Target: <500"                    accent={C.amber}  />
      <KPI icon={XCircle}      label="Rejected Orders" value="12"               sub="Last 1 hour"                     accent={C.red}    />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
      <Card title="Orders / Second — Last 10 min" badge={<Badge label="OK" />}>
        <ResponsiveContainer>
          <AreaChart data={ordersData}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="t" {...axProps} />
            <YAxis {...axProps} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="v" name="Orders/s" stroke={C.blue} fill="#dbeafe" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <Card title="OMS Latency p95 (ms)">
        <ResponsiveContainer>
          <AreaChart data={omsLatData}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="t" {...axProps} />
            <YAxis {...axProps} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="v" name="Latency (ms)" stroke={C.purple} fill="#ede9fe" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  </div>
);

const RMSPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Shield}       label="Margin Utilisation" value="67%"  sub="Avg across clients"  trend={2.1}  accent={C.purple} />
      <KPI icon={AlertTriangle}label="Risk Breaches"      value="0"    sub="Last 1 hour"                       accent={C.green}  />
      <KPI icon={Activity}     label="Active Positions"   value="1,842" sub="Across all clients"               accent={C.blue}   />
      <KPI icon={XCircle}      label="Kill Switch Triggers"value="0"   sub="Today"                             accent={C.green}  />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
      <Card title="Margin Utilisation % — Last 10 min">
        <ResponsiveContainer>
          <AreaChart data={marginData}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="t" {...axProps} />
            <YAxis domain={[0, 100]} {...axProps} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="v" name="Margin %" stroke={C.purple} fill="#ede9fe" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {[
          { label: "NSE Exposure Limit",  used: "₹2.4Cr",  limit: "₹5Cr",   pct: 48, ok: true  },
          { label: "BSE Exposure Limit",  used: "₹1.1Cr",  limit: "₹3Cr",   pct: 37, ok: true  },
          { label: "NFO Gross Open Pos",  used: "₹8.2Cr",  limit: "₹10Cr",  pct: 82, ok: false },
          { label: "MCX Commodity Limit", used: "₹0.6Cr",  limit: "₹2Cr",   pct: 30, ok: true  },
        ].map(r => (
          <div key={r.label} style={{ background: C.surface, borderRadius: 10, padding: "14px 16px", border: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.text }}>{r.label}</span>
              <span style={{ fontSize: 11, color: r.ok ? C.green : C.amber, fontWeight: 700 }}>{r.pct}%</span>
            </div>
            <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${r.pct}%`, background: r.pct > 80 ? C.amber : C.blue, borderRadius: 3 }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
              <span style={{ fontSize: 10, color: C.faint }}>{r.used} used</span>
              <span style={{ fontSize: 10, color: C.faint }}>Limit: {r.limit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const FIXPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Wifi}         label="Active Sessions"   value="4"  sub="of 6 configured"  accent={C.green}  />
      <KPI icon={AlertTriangle}label="Degraded"          value="1"  sub="NFO_FIX_01"        accent={C.amber}  />
      <KPI icon={XCircle}      label="Down Sessions"     value="1"  sub="BFO_FIX_01"        accent={C.red}    />
      <KPI icon={Activity}     label="Total Rejects"     value="51" sub="Last 1 hour" trend={8.3} accent={C.red} />
    </div>
    <Card title="FIX Latency Trend (ms) — Last 10 min" badge={<Badge label="DEGRADED" />}>
      <ResponsiveContainer>
        <LineChart data={fixLatData}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="t" {...axProps} />
          <YAxis {...axProps} />
          <Tooltip content={<Tip />} />
          <Line dataKey="v" stroke={C.blue} strokeWidth={2} dot={false} name="Latency (ms)" />
        </LineChart>
      </ResponsiveContainer>
    </Card>
    <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>FIX Session Details</div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {["Session ID", "Host", "Status", "Latency", "Seq In", "Seq Out", "Rejects", "Heartbeat"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 600, fontSize: 11 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fixSessions.map((s, i) => (
            <tr key={s.id} style={{ borderBottom: "1px solid #f8fafc", background: i % 2 ? "#fafbfc" : C.surface }}>
              <td style={{ padding: "10px 12px", fontWeight: 700, color: C.text, fontFamily: "monospace", fontSize: 11 }}>{s.id}</td>
              <td style={{ padding: "10px 12px", color: C.muted, fontFamily: "monospace", fontSize: 11 }}>{s.host}</td>
              <td style={{ padding: "10px 12px" }}><Badge label={s.status} /></td>
              <td style={{ padding: "10px 12px", fontWeight: 700, color: s.status === "DOWN" ? C.faint : s.lat.startsWith("3") ? C.red : C.green }}>{s.lat}</td>
              <td style={{ padding: "10px 12px", color: C.muted, fontFamily: "monospace" }}>{s.seqIn.toLocaleString()}</td>
              <td style={{ padding: "10px 12px", color: C.muted, fontFamily: "monospace" }}>{s.seqOut.toLocaleString()}</td>
              <td style={{ padding: "10px 12px", fontWeight: 700, color: s.rej > 10 ? C.red : s.rej > 0 ? C.amber : C.green }}>{s.rej}</td>
              <td style={{ padding: "10px 12px" }}><Badge label={s.hb} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const MarketDataPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Radio}        label="NSE EQ Feed Lag"   value="12ms"  sub="Target: <20ms"   trend={-8}   accent={C.green}  />
      <KPI icon={Radio}        label="NFO Feed Lag"      value="18ms"  sub="Target: <20ms"   trend={5}    accent={C.amber}  />
      <KPI icon={Radio}        label="BSE Feed Lag"      value="9ms"   sub="Target: <20ms"   trend={-3}   accent={C.green}  />
      <KPI icon={AlertTriangle}label="Feed Disconnects"  value="1"     sub="NFO — 09:28"                  accent={C.red}    />
    </div>
    <Card title="Market Data Latency (ms) — Last 10 min" badge={<Badge label="WARN" />}>
      <ResponsiveContainer>
        <AreaChart data={mktLagData}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="t" {...axProps} />
          <YAxis {...axProps} />
          <Tooltip content={<Tip />} />
          <Area type="monotone" dataKey="v" name="Lag (ms)" stroke={C.teal} fill="#cffafe" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
    <div style={{ background: C.surface, borderRadius: 12, padding: 22, border: `1px solid ${C.border}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>Feed Status</div>
      {[
        { feed: "NSE EQ",  proto: "UDP Multicast", lag: "12ms",  pktLoss: "0%",    status: "UP" },
        { feed: "NSE FO",  proto: "UDP Multicast", lag: "18ms",  pktLoss: "0.01%", status: "UP" },
        { feed: "BSE EQ",  proto: "TCP",           lag: "9ms",   pktLoss: "0%",    status: "UP" },
        { feed: "NFO",     proto: "UDP Multicast", lag: "—",     pktLoss: "—",     status: "DOWN" },
        { feed: "MCX",     proto: "TCP",           lag: "22ms",  pktLoss: "0%",    status: "UP" },
      ].map((f, i) => (
        <div key={f.feed} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_MAP[f.status]?.dot, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{f.feed}</div>
            <div style={{ fontSize: 11, color: C.faint }}>{f.proto}</div>
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.text, minWidth: 60, textAlign: "right" }}>{f.lag}</div>
          <div style={{ fontSize: 12, color: C.muted, minWidth: 60, textAlign: "right" }}>{f.pktLoss}</div>
          <Badge label={f.status} />
        </div>
      ))}
    </div>
  </div>
);

const ExchangePage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Globe} label="NSE RTT"   value="0.82ms"  sub="Target: <2ms"  trend={-5}   accent={C.green}  />
      <KPI icon={Globe} label="BSE RTT"   value="1.14ms"  sub="Target: <2ms"  trend={2}    accent={C.green}  />
      <KPI icon={Globe} label="NFO RTT"   value="0.94ms"  sub="Target: <2ms"  trend={-2}   accent={C.green}  />
      <KPI icon={Globe} label="MCX RTT"   value="1.82ms"  sub="Target: <2ms"  trend={11}   accent={C.amber}  />
    </div>
    <Card title="Exchange RTT Trends (ms) — Last 10 min" height={260}>
      <ResponsiveContainer>
        <LineChart data={rttData}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="t" {...axProps} />
          <YAxis {...axProps} />
          <Tooltip content={<Tip />} />
          <Line dataKey="NSE" stroke={C.blue}   strokeWidth={2} dot={false} name="NSE" />
          <Line dataKey="BSE" stroke={C.purple} strokeWidth={2} dot={false} name="BSE" />
          <Line dataKey="NFO" stroke={C.teal}   strokeWidth={2} dot={false} name="NFO" />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  </div>
);

const LAMAPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ background: "#e0e7ff", border: "1px solid #c7d2fe", borderRadius: 10, padding: "11px 16px", fontSize: 12, color: "#3730a3", fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
      <Info size={13} color="#6366f1" />
      NSE LAMA compliance — all APIs must meet p99 ≤ NSE threshold. Data uploads due monthly.
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Zap}          label="Total API RPS"       value="23,294" sub="Across all endpoints"         accent={C.blue}   />
      <KPI icon={CheckCircle}  label="APIs Within Threshold"value="4 / 5" sub="1 approaching limit"          accent={C.green}  />
      <KPI icon={Activity}     label="System p99 Latency"  value="8.1ms"  sub="Best: /rms/check 2.9ms"       accent={C.purple} />
      <KPI icon={AlertTriangle}label="Threshold Breaches"  value="0"      sub="Last 30 days"                 accent={C.green}  />
    </div>
    <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>API Latency vs NSE Threshold</div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {["API Endpoint", "Req/sec", "p50", "p95", "p99", "Threshold", "Utilisation", "Status"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 600, fontSize: 11 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lamaMetrics.map((m, i) => {
            const p99n = parseFloat(m.p99);
            const thrn = parseFloat(m.thr);
            const pct  = Math.round((p99n / thrn) * 100);
            return (
              <tr key={m.api} style={{ borderBottom: "1px solid #f8fafc", background: i % 2 ? "#fafbfc" : C.surface }}>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: C.text, fontFamily: "monospace" }}>{m.api}</td>
                <td style={{ padding: "10px 12px", color: C.muted }}>{m.rps.toLocaleString()}</td>
                <td style={{ padding: "10px 12px", color: C.green, fontWeight: 600 }}>{m.p50}</td>
                <td style={{ padding: "10px 12px", color: C.text }}>{m.p95}</td>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: pct > 80 ? C.amber : C.text }}>{m.p99}</td>
                <td style={{ padding: "10px 12px", color: C.muted }}>{m.thr}</td>
                <td style={{ padding: "10px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: pct > 80 ? C.amber : C.blue, borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: pct > 80 ? C.amber : C.muted, minWidth: 30 }}>{pct}%</span>
                  </div>
                </td>
                <td style={{ padding: "10px 12px" }}><Badge label={m.ok ? "OK" : "WARN"} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

const AIRCAPage = () => {
  const [visible, setVisible] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone]       = useState(false);

  const run = () => {
    setRunning(true); setVisible(0); setDone(false);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setVisible(i);
      if (i >= rcaSteps.length) { clearInterval(t); setRunning(false); setDone(true); }
    }, 550);
  };

  const kindColor = { alert: C.red, correlation: C.purple, scan: C.teal, k8s: C.teal, logs: C.amber, rca: C.red, fix: C.green };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        <KPI icon={Bot}         label="RCAs This Month"   value="14" sub="Avg resolution: 4.2 min" accent={C.purple} />
        <KPI icon={CheckCircle} label="Auto-Remediated"   value="9"  sub="64% auto-resolved"       accent={C.green}  />
        <KPI icon={AlertTriangle}label="RCA Pending"      value="1"  sub="INC-0931"                accent={C.amber}  />
      </div>
      <div style={{ background: C.surface, borderRadius: 12, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>AI RCA Engine — INC-0931</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>NFO FIX session high reject rate · P1 · Triggered 09:31:14</div>
          </div>
          <button onClick={run} disabled={running}
            style={{ background: running ? "#e2e8f0" : C.navy, color: running ? C.muted : "#fff", border: "none", borderRadius: 8, padding: "10px 18px", fontSize: 12, fontWeight: 700, cursor: running ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 7 }}>
            <Bot size={13} />
            {running ? "Analysing…" : done ? "Re-run RCA" : "Run AI RCA"}
          </button>
        </div>

        {!running && !done && visible === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: C.faint, fontSize: 13 }}>
            Click <strong>Run AI RCA</strong> to trigger the AIOps engine on INC-0931
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {rcaSteps.slice(0, visible).map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 14, paddingBottom: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 4 }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: kindColor[step.kind] || C.faint, flexShrink: 0 }} />
                {i < visible - 1 && <div style={{ width: 2, flex: 1, background: "#e2e8f0", marginTop: 3 }} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: C.faint, fontFamily: "monospace", marginBottom: 3 }}>{step.t}</div>
                <div style={{
                  fontSize: 12, padding: "8px 12px", borderRadius: 8,
                  background: step.kind === "rca" ? "#fee2e2" : step.kind === "fix" ? "#d1fae5" : "#f8fafc",
                  borderLeft: `3px solid ${kindColor[step.kind] || "#e2e8f0"}`,
                  color: step.kind === "rca" ? C.red : step.kind === "fix" ? C.green : C.text,
                  fontWeight: step.kind === "rca" || step.kind === "fix" ? 700 : 400,
                }}>
                  {step.txt}
                </div>
              </div>
            </div>
          ))}
        </div>

        {running && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.blue, fontSize: 12, marginTop: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: C.blue, animation: "pulse 1s infinite" }} />
            Querying Prometheus · Elasticsearch · K8s events…
          </div>
        )}

        {done && (
          <div style={{ marginTop: 16, background: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#065f46", marginBottom: 8 }}>✓ RCA Complete — Root Cause Identified</div>
            <div style={{ fontSize: 12, color: "#047857", lineHeight: 1.7 }}>
              <strong>Root Cause:</strong> NFO tick-size rule change (effective 09:15) not propagated to price-validator service.<br />
              <strong>Fix:</strong> Deploy price-validator:v2.4.1 with updated NFO tick tables.<br />
              <strong>Prevention:</strong> Subscribe exchange rule-change events to CI/CD config sync pipeline.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const IncidentsPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={AlertTriangle}label="Open Incidents"    value="4"     sub="2× P1 · 2× P3"                  accent={C.red}    />
      <KPI icon={Clock}        label="MTTR (Month)"      value="4.2m"  sub="Target: <10m"       trend={-12}  accent={C.green}  />
      <KPI icon={CheckCircle}  label="Resolved Today"    value="1"     sub="INC-0929"                        accent={C.green}  />
      <KPI icon={Activity}     label="Total This Month"  value="18"    sub="vs 24 last month"   trend={-25}  accent={C.blue}   />
    </div>
    <div style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>Incident Queue</div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {["ID", "Severity", "Title", "Module", "Status", "Age", "Owner"].map(h => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 600, fontSize: 11 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc, i) => (
            <tr key={inc.id} style={{ borderBottom: "1px solid #f8fafc", background: i % 2 ? "#fafbfc" : C.surface }}>
              <td style={{ padding: "10px 12px", fontWeight: 700, color: C.blue, fontFamily: "monospace" }}>{inc.id}</td>
              <td style={{ padding: "10px 12px" }}><SevBadge s={inc.sev} /></td>
              <td style={{ padding: "10px 12px", fontWeight: 500, color: C.text }}>{inc.title}</td>
              <td style={{ padding: "10px 12px", color: C.muted }}>{inc.mod}</td>
              <td style={{ padding: "10px 12px" }}><Badge label={inc.state} /></td>
              <td style={{ padding: "10px 12px", color: C.muted }}>{inc.age}</td>
              <td style={{ padding: "10px 12px", fontWeight: 600, color: C.text }}>{inc.owner}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CompliancePage = () => {
  const sections = [...new Set(complianceData.map(i => i.section))];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <KPI icon={Shield}       label="Compliance Score" value="94%"    sub="vs 91% last quarter"  trend={-3}  accent={C.green}  />
        <KPI icon={CheckCircle}  label="Passed Checks"    value="7 / 9"  sub=""                                 accent={C.green}  />
        <KPI icon={AlertTriangle}label="Pending Items"    value="2"      sub="ATR · LAMA threshold"             accent={C.amber}  />
        <KPI icon={Clock}        label="Next Audit"       value="Jun 30" sub="NSE system audit"                 accent={C.blue}   />
      </div>
      {sections.map(sec => (
        <div key={sec} style={{ background: C.surface, borderRadius: 12, padding: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14, display: "flex", alignItems: "center", gap: 7 }}>
            <Shield size={13} color={C.blue} /> {sec}
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {["Compliance Item", "Frequency", "Last Submitted", "Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 600, fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {complianceData.filter(d => d.section === sec).map((d, i) => (
                <tr key={d.item} style={{ borderBottom: "1px solid #f8fafc" }}>
                  <td style={{ padding: "10px 12px", color: C.text }}>{d.item}</td>
                  <td style={{ padding: "10px 12px", color: C.muted }}>{d.freq}</td>
                  <td style={{ padding: "10px 12px", color: C.muted, fontFamily: "monospace" }}>{d.last}</td>
                  <td style={{ padding: "10px 12px" }}><Badge label={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};

const DRBCPPage = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      <KPI icon={Server}       label="Primary DC"        value="ACTIVE"   sub="Mumbai · 99.99% uptime"        accent={C.green}  />
      <KPI icon={HardDrive}    label="DR DC"             value="STANDBY"  sub="Chennai · Sync OK"             accent={C.blue}   />
      <KPI icon={Clock}        label="Replication Lag"   value="1.2s"     sub="Target: <5s"                   accent={C.green}  />
      <KPI icon={CheckCircle}  label="Last DR Drill"     value="Apr 01"   sub="RTO: 4.2 min ✓"               accent={C.green}  />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <div style={{ background: C.surface, borderRadius: 12, padding: 22, border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>RTO / RPO Status</div>
        {[
          { label: "Recovery Time Objective (RTO)",  target: "15 min",  actual: "4.2 min",  st: "PASS" },
          { label: "Recovery Point Objective (RPO)",  target: "1 min",   actual: "1.2 min",  st: "WARN" },
          { label: "Database Failover",               target: "30 sec",  actual: "22 sec",   st: "PASS" },
          { label: "Application Restore",             target: "5 min",   actual: "3.8 min",  st: "PASS" },
        ].map(r => (
          <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: C.text }}>{r.label}</div>
              <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>Target: {r.target} · Actual: {r.actual}</div>
            </div>
            <Badge label={r.st} />
          </div>
        ))}
      </div>
      <div style={{ background: C.surface, borderRadius: 12, padding: 22, border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 14 }}>DR Drill History</div>
        {[
          { date: "Apr 01, 2025", type: "Full Failover",  result: "PASS", rto: "4.2m", rpo: "1.2m" },
          { date: "Jan 02, 2025", type: "App Failover",   result: "PASS", rto: "3.8m", rpo: "0.9m" },
          { date: "Oct 01, 2024", type: "Full Failover",  result: "WARN", rto: "8.1m", rpo: "2.1m" },
          { date: "Jul 01, 2024", type: "DB Failover",    result: "PASS", rto: "1.2m", rpo: "0.4m" },
        ].map(d => (
          <div key={d.date} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f8fafc" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{d.date} · {d.type}</div>
              <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>RTO: {d.rto} · RPO: {d.rpo}</div>
            </div>
            <Badge label={d.result} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── NAV CONFIG ──────────────────────────────────────────────────────────────
const NAV = [
  { section: "OVERVIEW",     items: [{ id: "overview",   label: "Dashboard",        icon: LayoutDashboard }] },
  { section: "TRADING OPS",  items: [
    { id: "oms",        label: "OMS Monitor",      icon: Monitor    },
    { id: "rms",        label: "RMS Monitor",       icon: Shield     },
    { id: "fix",        label: "FIX Sessions",      icon: Wifi,    badge: "!" },
    { id: "marketdata", label: "Market Data",       icon: Radio      },
    { id: "exchange",   label: "Exchange RTT",      icon: Globe      },
  ]},
  { section: "INTELLIGENCE", items: [
    { id: "airca",      label: "AI RCA Engine",    icon: Bot        },
    { id: "lama",       label: "LAMA Monitor",     icon: Activity   },
  ]},
  { section: "INCIDENTS",    items: [
    { id: "incidents",  label: "Active Incidents", icon: AlertTriangle, badge: "4" },
  ]},
  { section: "COMPLIANCE",   items: [
    { id: "compliance", label: "NSE Compliance",   icon: FileText   },
    { id: "drbcp",      label: "DR / BCP",         icon: HardDrive  },
  ]},
];

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function ArgusTradOps() {
  const [nav, setNav]   = useState("overview");
  const [live, setLive] = useState({ orders: 4521, lat: 1.2, rtt: 0.82, lag: 12 });

  useEffect(() => {
    const id = setInterval(() => setLive({
      orders: Math.floor(3900 + Math.random() * 1100),
      lat:    +(1.0  + Math.random() * 0.6).toFixed(2),
      rtt:    +(0.72 + Math.random() * 0.4).toFixed(2),
      lag:    Math.floor(8 + Math.random() * 18),
    }), 1800);
    return () => clearInterval(id);
  }, []);

  const pageLabel = NAV.flatMap(g => g.items).find(i => i.id === nav)?.label || "Dashboard";

  const renderPage = () => {
    switch (nav) {
      case "overview":   return <OverviewPage live={live} />;
      case "oms":        return <OMSPage live={live} />;
      case "rms":        return <RMSPage />;
      case "fix":        return <FIXPage />;
      case "marketdata": return <MarketDataPage />;
      case "exchange":   return <ExchangePage />;
      case "airca":      return <AIRCAPage />;
      case "lama":       return <LAMAPage />;
      case "incidents":  return <IncidentsPage />;
      case "compliance": return <CompliancePage />;
      case "drbcp":      return <DRBCPPage />;
      default:           return null;
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "system-ui, -apple-system, 'Helvetica Neue', sans-serif", background: C.bg, overflow: "hidden" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 2px; }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.25} }
        button:hover { opacity: 0.88; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{ width: 216, background: C.navy, display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden" }}>
        {/* Logo */}
        <div style={{ padding: "22px 18px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#1a6ef7,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Eye size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" }}>ArgusTradOps</div>
              <div style={{ fontSize: 10, color: "#4c6ab0", fontWeight: 500 }}>Trading Intelligence</div>
            </div>
          </div>
        </div>

        {/* Live pill */}
        <div style={{ padding: "9px 18px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 9, color: "#4c9aff", fontWeight: 700, letterSpacing: "0.6px" }}>LIVE · NSE SESSION ACTIVE</span>
        </div>

        {/* Nav groups */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "10px 0" }}>
          {NAV.map(group => (
            <div key={group.section} style={{ marginBottom: 6 }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: "#2d4a7a", letterSpacing: "1px", padding: "7px 18px 3px", textTransform: "uppercase" }}>{group.section}</div>
              {group.items.map(item => {
                const active = nav === item.id;
                return (
                  <button key={item.id} onClick={() => setNav(item.id)}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "8px 18px", background: active ? "rgba(26,110,247,0.14)" : "transparent", border: "none", borderLeft: `3px solid ${active ? C.blue : "transparent"}`, cursor: "pointer", textAlign: "left", transition: "all .12s" }}>
                    <item.icon size={13} color={active ? "#4c9aff" : "#4c6ab0"} />
                    <span style={{ fontSize: 12, fontWeight: active ? 600 : 400, color: active ? "#e2e8f0" : "#8ba3cc", flex: 1 }}>{item.label}</span>
                    {item.badge && (
                      <span style={{ background: item.badge === "!" ? C.amber : C.red, color: "#fff", fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 8 }}>{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: "14px 18px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#1a6ef7,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0 }}>A</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#e2e8f0" }}>Arugs</div>
            <div style={{ fontSize: 9, color: "#4c6ab0" }}>Super Admin</div>
          </div>
          <Settings size={13} color="#4c6ab0" style={{ cursor: "pointer" }} />
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <header style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, height: 54, padding: "0 26px", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{pageLabel}</span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 20 }}>
            {[
              { label: "Orders/s", val: live.orders, color: C.blue   },
              { label: "OMS lat",  val: `${live.lat}ms`,  color: C.purple },
              { label: "NSE RTT",  val: `${live.rtt}ms`,  color: C.teal   },
              { label: "MktLag",   val: `${live.lag}ms`,  color: C.amber  },
            ].map(m => (
              <div key={m.label} style={{ textAlign: "right" }}>
                <div style={{ fontSize: 9, color: C.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{m.label}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: m.color }}>{m.val}</div>
              </div>
            ))}
            <div style={{ width: 1, height: 28, background: C.border }} />
            <div style={{ position: "relative" }}>
              <Bell size={16} color={C.muted} style={{ cursor: "pointer" }} />
              <div style={{ position: "absolute", top: -2, right: -2, width: 7, height: 7, borderRadius: "50%", background: C.red, border: "1.5px solid #fff" }} />
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
