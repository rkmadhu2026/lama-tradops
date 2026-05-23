import { useState } from "react";
import { PageFrame } from "@/components/layout/PageFrame";
import { DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { BTN_PRIMARY, BTN_GHOST } from "@/components/ui/dashboardStyles";
import { AlertTriangle, Clock, CheckCircle, Activity, Download, Plus } from "lucide-react";
import { incidents } from "@/services/mockTradingData";
import { motion } from "framer-motion";

export function Incidents() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedInc = incidents.find(i => i.id === selectedId);

  const SEV_COLORS: Record<string, string> = {
    P1: "#ef4444",
    P2: "#f97316",
    P3: "#eab308",
    P4: "#3b82f6"
  };

  const STATE_COLORS: Record<string, string> = {
    Investigating: "#3b82f6",
    Mitigated: "#eab308",
    Resolved: "#10b981"
  };

  return (
    <PageFrame title="Incidents" subtitle="Active platform alerts and resolution workflows">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        
        {/* Actions Bar */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button style={{ ...BTN_GHOST, display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <Download size={16} /> Export
          </button>
          <button style={{ ...BTN_PRIMARY, display: "flex", alignItems: "center", gap: 6, fontSize: 14 }}>
            <Plus size={16} /> New Incident
          </button>
        </div>

        {/* KPI Strip */}
        <KpiGrid items={[
          { label: "P1 Critical", value: incidents.filter(i => i.sev === "P1").length, sub: "Requires immediate action", icon: AlertTriangle, color: "#ef4444" },
          { label: "P2 High", value: incidents.filter(i => i.sev === "P2").length, sub: "Degraded performance", icon: Activity, color: "#f97316" },
          { label: "SLA Breach", value: "1", sub: "Missed target resolution", icon: Clock, color: "#ef4444" },
          { label: "MTTR", value: "42m", sub: "Last 7 days avg", icon: CheckCircle, color: "#10b981", trend: "-5%" },
        ]} />

        {/* Layout with Detail Panel */}
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          
          {/* Incident List matching OverviewDashboard */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <DashPanel title="Incident Records" icon={AlertTriangle} iconColor="#ef4444" accentTop="#ef4444" noPad>
              {incidents.map((inc) => {
                const isSelected = selectedId === inc.id;
                const sevColor = SEV_COLORS[inc.sev] || SEV_COLORS.P4;
                const stateColor = STATE_COLORS[inc.state] || "#64748b";
                
                const rowBg = isSelected ? "color-mix(in srgb, var(--le-primary) 15%, transparent)" : "transparent";

                return (
                  <div key={inc.id} onClick={() => setSelectedId(isSelected ? null : inc.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--le-border)", background: rowBg, cursor: "pointer", transition: "background 0.2s" }}>
                    <span style={{ fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 6, background: `${sevColor}15`, color: sevColor, border: `1px solid ${sevColor}30` }}>{inc.sev}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--le-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inc.title}</div>
                      <div style={{ fontSize: 12, color: "var(--le-muted)", marginTop: 6 }}>
                        <span style={{ color: "var(--le-primary)", fontWeight: 700 }}>{inc.id}</span> · {inc.mod} · {inc.age} · {inc.owner}
                      </div>
                    </div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 12, background: `${stateColor}15`, color: stateColor }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: stateColor }}></span>
                      {inc.state}
                    </span>
                  </div>
                );
              })}
            </DashPanel>
          </div>

          {/* Detail Panel */}
          {selectedInc && (
            <div style={{ width: "380px", flexShrink: 0 }}>
              <DashPanel title={`Incident ${selectedInc.id}`} icon={Activity} iconColor="var(--le-primary)">
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1px", color: "var(--le-muted)", marginBottom: "14px" }}>Incident Details</div>
                    
                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Priority</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)", fontWeight: 700 }}>{selectedInc.sev}</div>
                    </div>
                    
                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>State</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)", fontWeight: 700 }}>{selectedInc.state}</div>
                    </div>
                    
                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Description</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)", lineHeight: 1.5 }}>{selectedInc.title}</div>
                    </div>

                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Config Item</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-primary)", cursor: "pointer", fontWeight: 600 }}>{selectedInc.mod}</div>
                    </div>

                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Assigned</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)" }}>{selectedInc.owner}</div>
                    </div>
                  </div>

                  <div style={{ borderTop: "1px solid var(--le-border)", paddingTop: 18 }}>
                    <div style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1px", color: "var(--le-muted)", marginBottom: "14px" }}>Resolution Information</div>
                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Close code</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)" }}>{selectedInc.state === 'Resolved' ? 'Solved (Workaround)' : '—'}</div>
                    </div>
                    <div style={{ display: "flex", marginBottom: "10px" }}>
                      <div style={{ width: "110px", fontSize: "13px", color: "var(--le-muted)", fontWeight: 600 }}>Close notes</div>
                      <div style={{ flex: 1, fontSize: "14px", color: "var(--le-text)", lineHeight: 1.5 }}>{selectedInc.state === 'Resolved' ? 'Restarted service to clear queue.' : '—'}</div>
                    </div>
                  </div>

                  <button style={{ ...BTN_PRIMARY, width: "100%", marginTop: "10px", fontSize: "14px", padding: "10px 18px" }} onClick={() => setSelectedId(null)}>
                    Close Panel
                  </button>
                </div>
              </DashPanel>
            </div>
          )}
        </div>

      </motion.div>
    </PageFrame>
  );
}
