import { useState } from "react";
import { Bot, CheckCircle, AlertTriangle, Cpu, Search, Wrench, GitBranch, FileText, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { rcaSteps } from "@/services/mockTradingData";

const KIND_COLOR: Record<string, string> = {
  alert: "#ef4444", correlation: "#a78bfa", scan: "#38bdf8",
  k8s: "#10b981", logs: "#f97316", rca: "#ef4444", fix: "#10b981",
};
const KIND_ICON: Record<string, React.ElementType> = {
  alert: AlertTriangle, correlation: Zap, scan: Search,
  k8s: Cpu, logs: FileText, rca: GitBranch, fix: Wrench,
};

export function RCAReports() {
  const [visible, setVisible] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const run = () => {
    setRunning(true); setVisible(0); setDone(false);
    let i = 0;
    const t = setInterval(() => {
      i++; setVisible(i);
      if (i >= rcaSteps.length) { clearInterval(t); setRunning(false); setDone(true); }
    }, 550);
  };

  return (
    <PageFrame title="AI RCA Engine" subtitle="Automated Root Cause Analysis and Remediation">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Bot} iconBg="#7c3aed"
          title="AI RCA Engine"
          subtitle="Automated Root Cause Analysis · Powered by AIOps correlation engine"
          actions={
            <button onClick={run} disabled={running} style={{
              padding: "8px 18px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: running ? "not-allowed" : "pointer",
              background: running ? "rgba(255,255,255,0.1)" : "#7c3aed", border: "none", color: "#fff",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <Bot size={15} />
              {running ? "Analysing..." : done ? "Re-run RCA" : "Run AI RCA"}
            </button>
          } />

        <KpiGrid items={[
          { label: "RCAs This Month", value: "14", sub: "Avg resolution: 4.2 min", icon: Bot, color: "#a78bfa" },
          { label: "Auto-Remediated", value: "9", sub: "64% auto-resolved", icon: CheckCircle, color: "#10b981" },
          { label: "RCA Pending", value: "1", sub: "INC-0931", icon: AlertTriangle, color: "#f97316" },
        ]} />

        <DashPanel title="AI RCA Engine — INC-0931" icon={Bot} iconColor="#a78bfa"
          action={<span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 10, fontWeight: 800, background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>P1 · Investigating</span>}>
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 12, color: "var(--le-muted)", fontWeight: 600 }}>NFO FIX session high reject rate · Triggered 09:31:14</p>
          </div>

          {!running && !done && visible === 0 && (
            <div style={{ padding: "48px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, border: "2px dashed var(--le-border)", borderRadius: 10 }}>
              <Bot size={36} color="#475569" />
              <p style={{ fontSize: 13, color: "var(--le-muted)", fontWeight: 600 }}>Click <strong style={{ color: "var(--le-text)" }}>Run AI RCA</strong> to trigger the AIOps engine on INC-0931</p>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <AnimatePresence>
              {rcaSteps.slice(0, visible).map((step, i) => {
                const c = KIND_COLOR[step.kind] ?? "#64748b";
                const StepIcon = KIND_ICON[step.kind] ?? Bot;
                const isRca = step.kind === "rca";
                const isFix = step.kind === "fix";
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    style={{ display: "flex", gap: 14, paddingBottom: 16, position: "relative" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: `${c}20`, border: `2px solid ${c}50`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1 }}>
                        <StepIcon size={12} color={c} />
                      </div>
                      {i < rcaSteps.length - 1 && <div style={{ width: 2, flex: 1, background: "var(--le-border)", marginTop: 4 }} />}
                    </div>
                    <div style={{ flex: 1, paddingBottom: 4 }}>
                      <div style={{ fontSize: 10, color: "var(--le-muted)", fontFamily: "monospace", fontWeight: 700, marginBottom: 4 }}>{step.t}</div>
                      <div style={{
                        fontSize: 13, padding: "10px 14px", borderRadius: 8,
                        borderLeft: `3px solid ${c}`,
                        background: isRca ? "rgba(239,68,68,0.08)" : isFix ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.04)",
                        color: isRca ? "#fca5a5" : isFix ? "#34d399" : "var(--le-text)",
                        fontWeight: isRca || isFix ? 800 : 600,
                      }}>
                        {step.txt}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {running && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#93c5fd", fontSize: 12, fontWeight: 700, marginTop: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#3b82f6" }} />
              Querying Prometheus · Elasticsearch · K8s events...
            </div>
          )}

          {done && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              style={{ marginTop: 16, padding: "16px", borderRadius: 10, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 800, color: "#34d399", marginBottom: 10 }}>
                <CheckCircle size={16} /> RCA Complete — Root Cause Identified
              </div>
              <p style={{ fontSize: 13, color: "#a7f3d0", marginBottom: 6 }}><strong>Root Cause:</strong> NFO tick-size rule change (09:15) not propagated to price-validator service.</p>
              <p style={{ fontSize: 13, color: "#a7f3d0", marginBottom: 6 }}><strong>Fix:</strong> Deploy price-validator:v2.4.1 with updated NFO tick tables.</p>
              <p style={{ fontSize: 13, color: "#a7f3d0" }}><strong>Prevention:</strong> Subscribe exchange rule-change events to CI/CD config sync pipeline.</p>
            </motion.div>
          )}
        </DashPanel>
      </motion.div>
    </PageFrame>
  );
}
