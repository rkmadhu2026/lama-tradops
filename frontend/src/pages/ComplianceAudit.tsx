import { Shield, CheckCircle, AlertTriangle, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { complianceData } from "@/services/mockTradingData";

const STATUS_COLOR: Record<string, string> = { PASS: "#10b981", WARN: "#f97316", PENDING: "#3b82f6" };

export function ComplianceAudit() {
  const sections = [...new Set(complianceData.map(i => i.section))];

  return (
    <PageFrame title="NSE Compliance" subtitle="Regulatory compliance checks and system audit statuses">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Shield} iconBg="#10b981"
          title="NSE Compliance Audit"
          subtitle={`Compliance Dashboard · ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
          actions={<span style={{ fontSize: 12, padding: "6px 14px", borderRadius: 20, fontWeight: 700, background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>Score: 94%</span>} />

        <KpiGrid items={[
          { label: "Compliance Score", value: "94%", sub: "vs 91% last quarter", icon: Shield, color: "#10b981", trend: "+3%" },
          { label: "Passed Checks", value: "7 / 9", sub: "All critical passed", icon: CheckCircle, color: "#10b981" },
          { label: "Pending Items", value: "2", sub: "ATR · LAMA threshold", icon: AlertTriangle, color: "#f97316" },
          { label: "Next Audit", value: "Jun 30", sub: "NSE system audit", icon: Clock, color: "#3b82f6" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {sections.map(sec => (
            <DashPanel key={sec} title={sec} icon={Shield} iconColor="#10b981" noPad>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--le-border)" }}>
                    {["Compliance Item", "Frequency", "Last Submitted", "Status"].map(h => (
                      <th key={h} style={{ padding: "8px 14px", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--le-muted)", textAlign: "left", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {complianceData.filter(d => d.section === sec).map(d => {
                    const color = STATUS_COLOR[d.status] ?? "#64748b";
                    return (
                      <tr key={d.item} style={{ borderBottom: "1px solid var(--le-border)" }}>
                        <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>{d.item}</td>
                        <td style={{ padding: "12px 14px", fontSize: 12, color: "var(--le-muted)" }}>{d.freq}</td>
                        <td style={{ padding: "12px 14px", fontSize: 12, fontFamily: "monospace", color: "var(--le-muted)" }}>{d.last}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 10, background: `${color}15`, color, border: `1px solid ${color}30` }}>
                            <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </DashPanel>
          ))}
        </div>
      </motion.div>
    </PageFrame>
  );
}
