import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ShieldAlert, CheckCircle, Clock, AlertTriangle, Shield, FileText, Wrench } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { theme } from "@/theme/theme";

type Sev = "Critical" | "High" | "Medium" | "Low";
type Stat = "Open" | "In Remediation" | "Closed" | "Accepted Risk";
interface VF { id: string; title: string; severity: Sev; status: Stat; system: string; cve?: string; discovered: string; deadline: string; owner: string; description: string; remediation: string; }

const SEV_COLORS: Record<Sev, string> = { Critical: theme.severity.critical, High: theme.severity.high, Medium: theme.severity.medium, Low: theme.severity.low };
const STAT_COLORS: Record<Stat, string> = { Open: "#ef4444", "In Remediation": "#f59e0b", Closed: "#10b981", "Accepted Risk": "#64748b" };

const FINDINGS: VF[] = [
  { id: "VPT-2026-001", title: "SQL Injection in Trade History API", severity: "Critical", status: "Closed", system: "Trade History API", cve: "N/A", discovered: "Jan 15, 2026", deadline: "Feb 15, 2026", owner: "Dev Team", description: "Unparameterised query allowed UNION-based SQL injection.", remediation: "Replaced raw SQL with parameterised ORM queries." },
  { id: "VPT-2026-002", title: "Weak TLS on Admin Portal (TLS 1.0/1.1)", severity: "High", status: "Closed", system: "Admin Portal", cve: "CVE-2011-3389", discovered: "Jan 15, 2026", deadline: "Mar 1, 2026", owner: "Infra Team", description: "Admin portal accepted TLS 1.0/1.1 connections.", remediation: "Enforced TLS 1.2+ in Nginx. Disabled RC4 ciphers." },
  { id: "VPT-2026-003", title: "IDOR on Order Details Endpoint", severity: "High", status: "In Remediation", system: "Order API", cve: "N/A", discovered: "Jan 16, 2026", deadline: "May 31, 2026", owner: "Dev Team", description: "Users could access other users' orders by incrementing IDs.", remediation: "Ownership check middleware. UUID-based order IDs." },
  { id: "VPT-2026-004", title: "Overly Permissive S3 Bucket Policy", severity: "Medium", status: "In Remediation", system: "Log Archive", cve: "N/A", discovered: "Jan 17, 2026", deadline: "Jun 15, 2026", owner: "Infra Team", description: "s3:GetObject allowed for * principal exposing audit logs.", remediation: "Restricting bucket policy to specific IAM roles." },
  { id: "VPT-2026-005", title: "Missing Rate Limiting on Auth Endpoint", severity: "Medium", status: "Closed", system: "Auth Service", cve: "N/A", discovered: "Jan 17, 2026", deadline: "Mar 15, 2026", owner: "Dev Team", description: "No rate limiting enabled brute-force attacks.", remediation: "5 attempts/10 min per IP. CAPTCHA after 3 failures." },
  { id: "VPT-2026-006", title: "Verbose Error Messages (Stack Traces)", severity: "Low", status: "Closed", system: "Multiple APIs", cve: "N/A", discovered: "Jan 18, 2026", deadline: "Apr 1, 2026", owner: "Dev Team", description: "Unhandled exceptions returned full stack traces.", remediation: "Centralised error handler with generic messages." },
  { id: "VPT-2026-007", title: "No Network Segmentation (Trading/Corp VLAN)", severity: "Medium", status: "Open", system: "Network Infra", cve: "N/A", discovered: "Jan 18, 2026", deadline: "Jun 30, 2026", owner: "Network Team", description: "Trading and corporate systems share a flat network.", remediation: "VLAN segmentation design in progress." },
  { id: "VPT-2026-008", title: "Unpatched OS (Ubuntu 20.04 Past EoL)", severity: "Low", status: "In Remediation", system: "Server Fleet", cve: "Various", discovered: "Jan 19, 2026", deadline: "Jun 30, 2026", owner: "Infra Team", description: "3 servers running kernel 5.4 with 47 outstanding CVEs.", remediation: "Rolling OS update to Ubuntu 22.04 LTS." },
];

const CHART_DATA = (["Critical", "High", "Medium", "Low"] as Sev[]).map(sev => {
  const g = FINDINGS.filter(f => f.severity === sev);
  return { sev, Open: g.filter(f => f.status === "Open").length, "In Remediation": g.filter(f => f.status === "In Remediation").length, Closed: g.filter(f => f.status === "Closed").length };
});

export function VAPTTracker() {
  const [selSev, setSelSev] = useState<Sev | "All">("All");
  const [selStat, setSelStat] = useState<Stat | "All">("All");
  const [selected, setSelected] = useState<VF | null>(null);
  const visible = FINDINGS.filter(f => (selSev === "All" || f.severity === selSev) && (selStat === "All" || f.status === selStat));
  const openCount = FINDINGS.filter(f => f.status === "Open" || f.status === "In Remediation").length;
  const closedCount = FINDINGS.filter(f => f.status === "Closed").length;

  return (
    <PageFrame title="VAPT Tracker" subtitle="Vulnerability and Penetration Test findings tracker">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={ShieldAlert} iconBg="#ef4444"
          title="VAPT Tracker"
          subtitle="Vulnerability and Penetration Test findings — severity tracking, closure deadlines and remediation status"
          actions={<span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>{openCount} Open / In Remediation</span>} />

        <KpiGrid items={[
          { label: "Total Findings", value: String(FINDINGS.length), sub: "Jan 2026 assessment", icon: Shield, color: "#3b82f6" },
          { label: "Open / Remediation", value: String(openCount), sub: "Requires action", icon: AlertTriangle, color: "#f59e0b" },
          { label: "Closure Rate", value: `${Math.round((closedCount / FINDINGS.length) * 100)}%`, sub: `${closedCount} closed`, icon: CheckCircle, color: "#10b981" },
          { label: "Next Deadline", value: "May 31", sub: "VPT-2026-003 IDOR", icon: Clock, color: "#ef4444" },
        ]} />

        {/* Severity filter cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          {(["Critical", "High", "Medium", "Low"] as Sev[]).map(sev => {
            const g = FINDINGS.filter(f => f.severity === sev);
            const open = g.filter(f => f.status !== "Closed" && f.status !== "Accepted Risk").length;
            const closed = g.filter(f => f.status === "Closed").length;
            const color = SEV_COLORS[sev];
            const isActive = selSev === sev;
            return (
              <button key={sev} onClick={() => setSelSev(selSev === sev ? "All" : sev)}
                style={{ textAlign: "left", cursor: "pointer", background: isActive ? `${color}10` : "var(--le-card)", border: `1px solid ${isActive ? color : "var(--le-border)"}`, borderRadius: 10, padding: "14px 16px", transition: "all 0.15s" }}>
                <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color, marginBottom: 8 }}>{sev}</div>
                <div style={{ display: "flex", gap: 20, marginBottom: 10 }}>
                  <div><div style={{ fontSize: 10, color: "var(--le-muted)" }}>Open</div><div style={{ fontSize: 26, fontWeight: 900, color }}>{open}</div></div>
                  <div><div style={{ fontSize: 10, color: "var(--le-muted)" }}>Closed</div><div style={{ fontSize: 26, fontWeight: 900, color: "var(--le-text)" }}>{closed}</div></div>
                </div>
                <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.07)" }}>
                  <div style={{ height: "100%", width: g.length ? `${(closed / g.length) * 100}%` : "0%", background: "#10b981", borderRadius: 2 }} />
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <DashPanel title="Findings by Severity and Status" icon={Shield} iconColor="#3b82f6">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={CHART_DATA} barGap={2} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="sev" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="Open" stackId="a" fill="#ef4444" />
                <Bar dataKey="In Remediation" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Closed" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </DashPanel>

          <DashPanel title={selected ? selected.id : "Finding Detail"} icon={FileText} iconColor="#a78bfa"
            action={selected ? <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: `${SEV_COLORS[selected.severity]}15`, color: SEV_COLORS[selected.severity], border: `1px solid ${SEV_COLORS[selected.severity]}30` }}>{selected.severity}</span> : undefined}>
            {selected ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 10, background: `${STAT_COLORS[selected.status]}15`, color: STAT_COLORS[selected.status] }}>{selected.status}</span>
                  {selected.cve && selected.cve !== "N/A" && <span style={{ fontSize: 10, fontFamily: "monospace", padding: "3px 8px", borderRadius: 4, background: "rgba(255,255,255,0.06)", color: "var(--le-muted)" }}>{selected.cve}</span>}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)", lineHeight: 1.4 }}>{selected.title}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12, borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--le-border)", fontSize: 11 }}>
                  {[["System", selected.system], ["Owner", selected.owner], ["Discovered", selected.discovered], ["Deadline", selected.deadline]].map(([l, v]) => (
                    <div key={l}><span style={{ color: "var(--le-muted)" }}>{l}: </span><strong style={{ color: "var(--le-text)" }}>{v}</strong></div>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: "var(--le-muted)", lineHeight: 1.5 }}>{selected.description}</p>
                <div style={{ padding: "10px 14px", borderRadius: 8, background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#34d399", marginBottom: 6, display: "flex", alignItems: "center", gap: 5 }}><Wrench size={11} />Remediation</div>
                  <p style={{ fontSize: 12, color: "#a7f3d0", lineHeight: 1.5 }}>{selected.remediation}</p>
                </div>
              </div>
            ) : (
              <div style={{ padding: "40px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, border: "2px dashed var(--le-border)", borderRadius: 10 }}>
                <FileText size={28} color="#475569" />
                <p style={{ fontSize: 12, color: "var(--le-muted)" }}>Click a finding row to view details</p>
              </div>
            )}
          </DashPanel>
        </div>

        <DashPanel title="All Findings" icon={ShieldAlert} iconColor="#ef4444"
          action={
            <div style={{ display: "flex", gap: 6 }}>
              {(["All", "Open", "In Remediation", "Closed"] as (Stat | "All")[]).map(s => {
                const color = s !== "All" ? STAT_COLORS[s as Stat] : "#3b82f6";
                return (
                  <button key={s} onClick={() => setSelStat(s)} style={{ fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 10, cursor: "pointer", border: `1px solid ${selStat === s ? color : "var(--le-border)"}`, background: selStat === s ? `${color}15` : "transparent", color: selStat === s ? color : "var(--le-muted)" }}>{s}</button>
                );
              })}
            </div>
          } noPad>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                {["ID", "Title", "Sev", "Deadline", "Status"].map(h => <th key={h} style={{ padding: "10px 16px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {visible.map(f => (
                <tr key={f.id} onClick={() => setSelected(f)} style={{ borderBottom: "1px solid var(--le-border)", cursor: "pointer", background: selected?.id === f.id ? `${SEV_COLORS[f.severity]}08` : "transparent" }}>
                  <td style={{ padding: "12px 16px", fontSize: 11, fontFamily: "monospace", color: "var(--le-muted)" }}>{f.id}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--le-text)" }}>{f.title}</div>
                    <div style={{ fontSize: 11, color: "var(--le-muted)", marginTop: 2 }}>{f.system}</div>
                  </td>
                  <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: `${SEV_COLORS[f.severity]}15`, color: SEV_COLORS[f.severity] }}>{f.severity}</span></td>
                  <td style={{ padding: "12px 16px", fontSize: 12, fontFamily: "monospace", color: "var(--le-muted)" }}>{f.deadline}</td>
                  <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 10, background: `${STAT_COLORS[f.status]}15`, color: STAT_COLORS[f.status] }}>{f.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </DashPanel>
      </motion.div>
    </PageFrame>
  );
}
