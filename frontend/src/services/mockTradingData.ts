export const ts = (n: number, base: number, spread: number, key: string) =>
  Array.from({ length: n }, (_, i) => ({
    t: `${9 + Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, "0")}`,
    [key]: +(base + (Math.random() - 0.5) * spread).toFixed(2),
  }));

export const ordersData = ts(20, 4300, 900, "v");
export const omsLatData = ts(20, 1.3, 0.7, "v");
export const fixLatData = ts(20, 0.9, 0.5, "v");
export const mktLagData = ts(20, 14, 9, "v");
export const marginData = ts(20, 67, 14, "v");

export const rttData = Array.from({ length: 20 }, (_, i) => ({
  t: `${9 + Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, "0")}`,
  NSE: +(0.82 + Math.random() * 0.4).toFixed(2),
  BSE: +(1.14 + Math.random() * 0.5).toFixed(2),
  NFO: +(0.96 + Math.random() * 0.4).toFixed(2),
}));

export const fixSessions = [
  { id: "NSE_FIX_01", host: "10.1.1.10", status: "UP", lat: "0.82ms", seqIn: 182934, seqOut: 182891, rej: 3, hb: "OK" },
  { id: "NSE_FIX_02", host: "10.1.1.11", status: "UP", lat: "0.91ms", seqIn: 98234, seqOut: 98201, rej: 1, hb: "OK" },
  { id: "BSE_FIX_01", host: "10.1.2.10", status: "UP", lat: "1.21ms", seqIn: 45123, seqOut: 45100, rej: 0, hb: "OK" },
  { id: "NFO_FIX_01", host: "10.1.3.10", status: "DEGRADED", lat: "3.84ms", seqIn: 22012, seqOut: 21998, rej: 47, hb: "WARN" },
  { id: "MCX_FIX_01", host: "10.1.4.10", status: "UP", lat: "1.05ms", seqIn: 11240, seqOut: 11231, rej: 0, hb: "OK" },
  { id: "BFO_FIX_01", host: "10.1.5.10", status: "DOWN", lat: "—", seqIn: 0, seqOut: 0, rej: 0, hb: "FAIL" },
];

export const incidents = [
  { id: "INC-0931", sev: "P1", title: "NFO FIX session high reject rate", mod: "FIX Engine", state: "Investigating", age: "14m", owner: "Argus" },
  { id: "INC-0930", sev: "P2", title: "NSE EQ market data feed lag >50ms", mod: "Market Data", state: "Mitigated", age: "41m", owner: "Ravi" },
  { id: "INC-0929", sev: "P2", title: "OMS queue depth spike to 1,200", mod: "OMS", state: "Resolved", age: "2h", owner: "Priya" },
  { id: "INC-0928", sev: "P3", title: "BFO FIX session disconnected", mod: "FIX Engine", state: "Investigating", age: "3h", owner: "Argus" },
];

export const lamaMetrics = [
  { api: "/orders", rps: 4521, p50: "0.8ms", p95: "3.2ms", p99: "8.1ms", thr: "10ms", ok: true },
  { api: "/quotes", rps: 12840, p50: "0.4ms", p95: "1.8ms", p99: "4.2ms", thr: "5ms", ok: true },
  { api: "/positions", rps: 891, p50: "1.2ms", p95: "5.1ms", p99: "12.4ms", thr: "15ms", ok: false },
  { api: "/rms/check", rps: 4521, p50: "0.3ms", p95: "1.2ms", p99: "2.9ms", thr: "5ms", ok: true },
  { api: "/fix/route", rps: 4521, p50: "0.1ms", p95: "0.8ms", p99: "1.9ms", thr: "3ms", ok: true },
];

export const complianceData = [
  { section: "System Audit", item: "Server inventory updated", status: "PASS", freq: "Monthly", last: "May 01" },
  { section: "System Audit", item: "Capacity report submitted to NSE", status: "PASS", freq: "Monthly", last: "May 01" },
  { section: "Cyber Audit", item: "VAPT report submitted", status: "PASS", freq: "Annual", last: "Jan 15" },
  { section: "Cyber Audit", item: "ATR closure confirmation", status: "PENDING", freq: "Jun 30", last: "—" },
  { section: "LAMA", item: "LAMA metrics uploaded to NSE portal", status: "PASS", freq: "Monthly", last: "May 01" },
  { section: "LAMA", item: "API threshold review", status: "WARN", freq: "Quarterly", last: "Feb 28" },
  { section: "Glitch Reporting", item: "Trading glitch report", status: "PASS", freq: "On-event", last: "Apr 22" },
  { section: "DR / BCP", item: "DR drill conducted", status: "PASS", freq: "Quarterly", last: "Apr 01" },
  { section: "DR / BCP", item: "RTO / RPO validation", status: "PASS", freq: "Quarterly", last: "Apr 01" },
];

export const rcaSteps = [
  { t: "09:31:14", txt: "Alert fired: NFO FIX reject rate >5%  (current: 8.3%)", kind: "alert" },
  { t: "09:31:15", txt: "Correlated with: NFO latency spike at 09:29:22 (3.84ms vs baseline 0.9ms)", kind: "correlation" },
  { t: "09:31:16", txt: "Scanning deployment history — 0 deployments in last 2 h", kind: "scan" },
  { t: "09:31:17", txt: "Kubernetes events: 1 pod restart on fix-engine-nfo at 09:28:55", kind: "k8s" },
  { t: "09:31:18", txt: "Log analysis: 47 FIX 35=3 Reject msgs (58=Invalid price tick)", kind: "logs" },
  { t: "09:31:19", txt: "ROOT CAUSE: NFO tick-size rule change (09:15) not reflected in price-validator", kind: "rca" },
  { t: "09:31:20", txt: "RECOMMENDATION: Deploy price-validator:v2.4.1 with updated NFO tick tables", kind: "fix" },
];
