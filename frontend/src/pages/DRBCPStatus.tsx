import { Server, HardDrive, Clock, CheckCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";

const STATUS_COLOR: Record<string, string> = { PASS: "#10b981", WARN: "#f97316", FAIL: "#ef4444" };

export function DRBCPStatus() {
  const rtoMetrics = [
    { label: "Recovery Time Objective (RTO)", target: "15 min", actual: "4.2 min", st: "PASS" },
    { label: "Recovery Point Objective (RPO)", target: "1 min", actual: "1.2 min", st: "WARN" },
    { label: "Database Failover", target: "30 sec", actual: "22 sec", st: "PASS" },
    { label: "Application Restore", target: "5 min", actual: "3.8 min", st: "PASS" },
  ];
  const drillHistory = [
    { date: "Apr 01, 2025", type: "Full Failover", result: "PASS", rto: "4.2m", rpo: "1.2m" },
    { date: "Jan 02, 2025", type: "App Failover", result: "PASS", rto: "3.8m", rpo: "0.9m" },
    { date: "Oct 01, 2024", type: "Full Failover", result: "WARN", rto: "8.1m", rpo: "2.1m" },
    { date: "Jul 01, 2024", type: "DB Failover", result: "PASS", rto: "1.2m", rpo: "0.4m" },
  ];

  return (
    <PageFrame title="DR / BCP Status" subtitle="Disaster Recovery and Business Continuity Planning telemetry">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={ShieldCheck} iconBg="#3b82f6"
          title="DR / BCP Status"
          subtitle="Disaster Recovery & Business Continuity · Primary DC: Mumbai · DR DC: Chennai"
          actions={<span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>✓ Primary DC Active</span>} />

        <KpiGrid items={[
          { label: "Primary DC", value: "ACTIVE", sub: "Mumbai · 99.99% uptime", icon: Server, color: "#10b981" },
          { label: "DR DC", value: "STANDBY", sub: "Chennai · Sync OK", icon: HardDrive, color: "#3b82f6" },
          { label: "Replication Lag", value: "1.2s", sub: "Target: <5s", icon: Clock, color: "#10b981" },
          { label: "Last DR Drill", value: "Apr 01", sub: "RTO: 4.2 min ✓", icon: CheckCircle, color: "#10b981" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <DashPanel title="RTO / RPO Status" icon={Clock} iconColor="#3b82f6">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {rtoMetrics.map(r => {
                const color = STATUS_COLOR[r.st];
                return (
                  <div key={r.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--le-border)" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)", marginBottom: 4 }}>{r.label}</div>
                      <div style={{ fontSize: 11, color: "var(--le-muted)" }}>Target: {r.target} · Actual: <strong style={{ color }}>{r.actual}</strong></div>
                    </div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 10, background: `${color}15`, color, border: `1px solid ${color}30`, whiteSpace: "nowrap" }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />{r.st}
                    </span>
                  </div>
                );
              })}
            </div>
          </DashPanel>

          <DashPanel title="DR Drill History" icon={ShieldCheck} iconColor="#10b981">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {drillHistory.map(d => {
                const color = STATUS_COLOR[d.result];
                return (
                  <div key={d.date} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--le-border)" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)", marginBottom: 4 }}>{d.date} · {d.type}</div>
                      <div style={{ fontSize: 11, color: "var(--le-muted)" }}>RTO: {d.rto} · RPO: {d.rpo}</div>
                    </div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 10, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />{d.result}
                    </span>
                  </div>
                );
              })}
            </div>
          </DashPanel>
        </div>
      </motion.div>
    </PageFrame>
  );
}
