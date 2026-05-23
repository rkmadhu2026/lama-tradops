import React, { useState } from "react";
import { PageFrame } from "@/components/layout/PageFrame";

type Risk = "Low" | "Medium" | "High" | "Critical";
type Status = "Pending Approval" | "Approved" | "In Progress" | "Deployed" | "Rolled Back" | "Cancelled";
type Type = "Standard" | "Emergency" | "Planned";

interface CR { id: string; title: string; type: Type; system: string; risk: Risk; status: Status; requestedBy: string; approvedBy: string | null; window: string; created: string; description: string; rollback: string; tests: string[]; postValidation: string; }

const CHANGES: CR[] = [
  { id: "CHG-4412", title: "HPA Configuration for OMS Deployment", type: "Planned", system: "Order Management System", risk: "Medium", status: "Approved", requestedBy: "Priya Nair", approvedBy: "Rajan Mehta (CAB)", window: "Sat May 10, 02:00–04:00 IST", created: "May 6, 2026", description: "Configure HPA on OMS namespace: min=4, max=16, CPU target=65%. Add pre-market warm-up CronJob to scale to 8 pods by 09:00 IST.", rollback: "Delete HPA resource and revert to fixed replica count (4). Disable pre-market CronJob.", tests: ["Load test in UAT verified HPA scaling from 4→12 under peak", "Canary deployment — 1 pod for 30 min during off-market hours", "CPU metric visibility in Prometheus confirmed"], postValidation: "Monitor pod count and CPU during market open for 3 consecutive days. Alert if scale-up takes >90s." },
  { id: "CHG-4411", title: "Separate DB Connection Pools", type: "Planned", system: "API Database Gateway", risk: "High", status: "In Progress", requestedBy: "Rajan Mehta", approvedBy: "Rohit Sharma (CAB)", window: "Fri May 9, 22:00–01:00 IST", created: "May 5, 2026", description: "Split single 20-connection pool into OLTP (16) and Reporting (4) pools to prevent analytics queries blocking trade executions.", rollback: "Revert pool config to single shared pool. Restart gateway service.", tests: ["Connection pool utilisation test in staging", "Reporting query timeout test (>30s queries should abort)", "OLTP latency baseline before/after measured"], postValidation: "Monitor pool saturation metrics for 7 days. Verify zero timeout errors for standard executions." },
  { id: "CHG-4413", title: "Kafka Consumer Timeout Fix", type: "Emergency", system: "Message Broker (Kafka)", risk: "Critical", status: "Pending Approval", requestedBy: "Suresh Pillai", approvedBy: null, window: "Immediate / Next 2 Hours", created: "May 6, 2026", description: "Reduce session timeout from 60s to 10s to resolve slow rebalance during DR failovers. Fixes critical latency spike observed in last drill.", rollback: "Revert consumer config and initiate rolling restart of consumer pods.", tests: ["Rebalance simulation in staging — recovers in <15s", "No message loss confirmed via offset monitoring"], postValidation: "Monitor consumer group rebalance events in production. Perform controlled failover test off-hours." },
  { id: "CHG-4410", title: "TLS 1.2+ Enforcement", type: "Standard", system: "Admin Portal", risk: "Low", status: "Deployed", requestedBy: "Ananya Krishnan", approvedBy: "Rajan Mehta", window: "Mon Apr 28, 00:00–01:00 IST", created: "Apr 25, 2026", description: "Enforce TLS 1.2+ and disable weak ciphers on Admin Portal to meet compliance audit requirements.", rollback: "Deploy previous proxy configuration from backup — estimated 5 min.", tests: ["SSL Labs scan pre/post — confirmed A rating", "Load balancer health check confirms 200 OK"], postValidation: "Automated vulnerability scanner rescan scheduled. Monitoring for client connection dropouts." },
];

export function ChangeManagement() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<Status | "All">("All");

  const visibleChanges = CHANGES.filter(c => filterStatus === "All" || c.status === filterStatus);
  const selectedChange = CHANGES.find(c => c.id === selectedId);

  return (
    <PageFrame title="Change Management" subtitle="ServiceNow-inspired Enterprise Design System">
      <div style={{
        // Define ServiceNow Polaris-inspired CSS variables at the container level
        "--bg":"#f5f6fa", "--bg2":"#fff", "--bg3":"#ebedf5", "--bg4":"#f8f9fc",
        "--bdr":"#d8dce8", "--bdr2":"#c4c9d8", "--bdr3":"#e8eaf0",
        "--text":"#1b1f2e", "--text2":"#3d4358", "--text3":"#5c6178", "--dim":"#8a8fa8", "--dim2":"#aeb3c8",
        "--brand":"#1a6b4a", "--brand-bg":"#e8f4ee", "--brand-bdr":"#b8dcc8", "--brand2":"#135a3c",
        "--p1":"#c4280a", "--p1-bg":"#fce8e4", "--p2":"#d46b08", "--p2-bg":"#fef3e4",
        "--p3":"#1a6b8a", "--p3-bg":"#e4f0f6", "--p4":"#4a4a6a", "--p4-bg":"#ececf2",
        "--success":"#1a7a3a", "--success-bg":"#e4f6ea", "--warning":"#b87a00", "--warning-bg":"#fef8e0",
        "--danger":"#c4280a", "--danger-bg":"#fce8e4", "--info":"#1a5a9a", "--info-bg":"#e4eef8",
        "--s-new":"#6a4ac0", "--s-new-bg":"#f0ecfa", "--s-assigned":"#1a5a9a", "--s-assigned-bg":"#e4eef8",
        "--s-wip":"#0a7a6a", "--s-wip-bg":"#e0f4f0", "--s-resolved":"#1a7a3a", "--s-resolved-bg":"#e4f6ea",
        "--s-closed":"#6a6a80", "--s-closed-bg":"#ececf2",
        "--sh-sm":"0 1px 2px rgba(27,31,46,.06)", "--sh-lg":"0 4px 16px rgba(27,31,46,.1)",
        "--r":"8px", "--r2":"6px", "--r3":"4px",
        
        fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif",
        fontSize: "13px",
        color: "var(--text)",
        background: "var(--bg)",
        border: "1px solid var(--bdr)",
        borderRadius: "var(--r)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        minHeight: "650px",
      } as React.CSSProperties}>
        
        {/* KPI Strip */}
        <div style={{ display: "flex", gap: "12px", padding: "16px 20px", overflowX: "auto", background: "var(--bg)", borderBottom: "1px solid var(--bdr)" }}>
          <div style={{ flex: 1, minWidth: "150px", background: "var(--bg2)", borderRadius: "var(--r)", border: "1px solid var(--bdr)", borderTop: "3px solid var(--warning)", padding: "14px 16px", boxShadow: "var(--sh-sm)" }}>
            <div style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)" }}>Pending Approval</div>
            <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", margin: "4px 0 2px", color: "var(--warning)" }}>{CHANGES.filter(c => c.status === "Pending Approval").length}</div>
          </div>
          <div style={{ flex: 1, minWidth: "150px", background: "var(--bg2)", borderRadius: "var(--r)", border: "1px solid var(--bdr)", borderTop: "3px solid var(--brand)", padding: "14px 16px", boxShadow: "var(--sh-sm)" }}>
            <div style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)" }}>Approved & Sched</div>
            <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", margin: "4px 0 2px", color: "var(--brand)" }}>{CHANGES.filter(c => c.status === "Approved").length}</div>
          </div>
          <div style={{ flex: 1, minWidth: "150px", background: "var(--bg2)", borderRadius: "var(--r)", border: "1px solid var(--bdr)", borderTop: "3px solid var(--s-new)", padding: "14px 16px", boxShadow: "var(--sh-sm)" }}>
            <div style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)" }}>In Progress</div>
            <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", margin: "4px 0 2px", color: "var(--s-new)" }}>{CHANGES.filter(c => c.status === "In Progress").length}</div>
          </div>
          <div style={{ flex: 1, minWidth: "150px", background: "var(--bg2)", borderRadius: "var(--r)", border: "1px solid var(--bdr)", borderTop: "3px solid var(--danger)", padding: "14px 16px", boxShadow: "var(--sh-sm)" }}>
            <div style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)" }}>Emergency</div>
            <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", margin: "4px 0 2px", color: "var(--danger)" }}>{CHANGES.filter(c => c.type === "Emergency").length}</div>
          </div>
        </div>

        {/* List Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", background: "var(--bg2)", borderBottom: "1px solid var(--bdr)" }}>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: "8px" }}>
            Change Requests
            <span style={{ fontSize: "12px", fontWeight: 500, color: "var(--dim)", background: "var(--bg3)", padding: "2px 8px", borderRadius: "10px" }}>
              {CHANGES.length}
            </span>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button style={{ height: "28px", padding: "0 10px", borderRadius: "var(--r3)", border: "1px solid var(--bdr)", background: "var(--bg2)", fontSize: "11px", fontWeight: 500, color: "var(--text3)", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
              ↓ Export
            </button>
            <button style={{ height: "28px", padding: "0 10px", borderRadius: "var(--r3)", border: "1px solid var(--brand)", background: "var(--brand)", fontSize: "11px", fontWeight: 500, color: "#fff", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
              + New Change
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 20px", background: "var(--bg4)", borderBottom: "1px solid var(--bdr3)", overflowX: "auto" }}>
          <span style={{ fontSize: "10px", color: "var(--dim)", fontWeight: 600 }}>Filters:</span>
          {(["All", "Pending Approval", "Approved", "In Progress", "Deployed"] as const).map(s => (
            <span key={s} onClick={() => setFilterStatus(s)} style={{ 
              display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "14px", 
              border: filterStatus === s ? "1px solid var(--brand-bdr)" : "1px solid var(--bdr)", 
              background: filterStatus === s ? "var(--brand-bg)" : "var(--bg2)", 
              fontSize: "11px", fontWeight: filterStatus === s ? 600 : 500, 
              color: filterStatus === s ? "var(--brand2)" : "var(--text3)", 
              cursor: "pointer", whiteSpace: "nowrap" 
            }}>
              {s}
            </span>
          ))}
        </div>

        {/* Layout with Detail Panel */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Data Table */}
          <div style={{ overflowX: "auto", overflowY: "auto", flex: 1, background: "var(--bg2)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
              <thead style={{ position: "sticky", top: 0, zIndex: 5 }}>
                <tr>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)", width: "40px" }}>
                    <input type="checkbox" style={{ accentColor: "var(--brand)", cursor: "pointer" }} />
                  </th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>Number</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>Type</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>Short Description</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>Risk</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>State</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>System</th>
                  <th style={{ padding: "8px 12px", fontSize: "10.5px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--dim)", background: "var(--bg3)", borderBottom: "2px solid var(--bdr)" }}>Planned Window</th>
                </tr>
              </thead>
              <tbody>
                {visibleChanges.map((cr) => {
                  const isSelected = selectedId === cr.id;
                  const rowBg = isSelected ? "var(--brand-bg)" : "transparent";

                  let typeBg, typeColor;
                  if (cr.type === "Emergency") { typeBg = "var(--danger-bg)"; typeColor = "var(--danger)"; }
                  else if (cr.type === "Standard") { typeBg = "var(--bg3)"; typeColor = "var(--text3)"; }
                  else { typeBg = "var(--info-bg)"; typeColor = "var(--info)"; }

                  let riskBg, riskColor, riskBdr;
                  if (cr.risk === "Critical") { riskBg = "var(--p1-bg)"; riskColor = "var(--p1)"; riskBdr = "rgba(196,40,10,.2)"; }
                  else if (cr.risk === "High") { riskBg = "var(--p2-bg)"; riskColor = "var(--p2)"; riskBdr = "rgba(212,107,8,.2)"; }
                  else if (cr.risk === "Medium") { riskBg = "var(--warning-bg)"; riskColor = "var(--warning)"; riskBdr = "rgba(184,122,0,.2)"; }
                  else { riskBg = "var(--success-bg)"; riskColor = "var(--success)"; riskBdr = "rgba(26,122,58,.2)"; }

                  let stBg, stColor;
                  if (cr.status === "Pending Approval") { stBg = "var(--warning-bg)"; stColor = "var(--warning)"; }
                  else if (cr.status === "Approved") { stBg = "var(--info-bg)"; stColor = "var(--info)"; }
                  else if (cr.status === "In Progress") { stBg = "var(--s-new-bg)"; stColor = "var(--s-new)"; }
                  else if (cr.status === "Deployed") { stBg = "var(--success-bg)"; stColor = "var(--success)"; }
                  else { stBg = "var(--bg3)"; stColor = "var(--dim)"; }

                  return (
                    <tr key={cr.id} style={{ background: rowBg, transition: "background .05s", cursor: "pointer", borderBottom: "1px solid var(--bdr3)" }} onClick={() => setSelectedId(isSelected ? null : cr.id)}>
                      <td style={{ padding: "7px 12px" }}>
                        <input type="checkbox" checked={isSelected} readOnly style={{ accentColor: "var(--brand)", cursor: "pointer" }} />
                      </td>
                      <td style={{ padding: "7px 12px", color: "var(--brand)", fontWeight: 500, cursor: "pointer" }}>{cr.id}</td>
                      <td style={{ padding: "7px 12px" }}>
                        <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 6px", borderRadius: "4px", background: typeBg, color: typeColor }}>
                          {cr.type}
                        </span>
                      </td>
                      <td style={{ padding: "7px 12px", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cr.title}</td>
                      <td style={{ padding: "7px 12px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "var(--r3)", fontSize: "10px", fontWeight: 600, background: riskBg, color: riskColor, border: `1px solid ${riskBdr}` }}>
                          {cr.risk}
                        </span>
                      </td>
                      <td style={{ padding: "7px 12px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "var(--r3)", fontSize: "10px", fontWeight: 600, background: stBg, color: stColor }}>
                          <span style={{ display: "inline-block", width: "5px", height: "5px", borderRadius: "50%", background: stColor }}></span>
                          {cr.status}
                        </span>
                      </td>
                      <td style={{ padding: "7px 12px" }}>{cr.system}</td>
                      <td style={{ padding: "7px 12px", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: "var(--text3)" }}>{cr.window}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detail Panel */}
          {selectedChange && (
            <div style={{ background: "var(--bg2)", borderLeft: "1px solid var(--bdr)", width: "380px", flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "var(--sh-lg)" }}>
              <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>{selectedChange.id}</h3>
                  {selectedChange.type === "Emergency" && (
                    <span style={{ fontSize: "9px", fontWeight: 700, padding: "2px 6px", borderRadius: "4px", background: "var(--danger)", color: "#fff", textTransform: "uppercase" }}>
                      Emergency
                    </span>
                  )}
                </div>
                <button onClick={() => setSelectedId(null)} style={{ width: "28px", height: "28px", border: "none", background: "transparent", fontSize: "16px", color: "var(--dim)", borderRadius: "var(--r3)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                
                {/* Actions */}
                <div style={{ display: "flex", gap: "8px", marginBottom: "16px", paddingBottom: "16px", borderBottom: "1px solid var(--bdr3)" }}>
                  {selectedChange.status === "Pending Approval" && (
                    <>
                      <button style={{ flex: 1, padding: "6px", borderRadius: "var(--r3)", border: "none", background: "var(--success)", color: "#fff", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Approve (CAB)</button>
                      <button style={{ flex: 1, padding: "6px", borderRadius: "var(--r3)", border: "1px solid var(--bdr)", background: "var(--bg2)", color: "var(--text3)", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Reject</button>
                    </>
                  )}
                  {selectedChange.status === "Approved" && (
                    <button style={{ flex: 1, padding: "6px", borderRadius: "var(--r3)", border: "none", background: "var(--info)", color: "#fff", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Begin Execution</button>
                  )}
                  {selectedChange.status === "In Progress" && (
                    <button style={{ flex: 1, padding: "6px", borderRadius: "var(--r3)", border: "none", background: "var(--success)", color: "#fff", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>Mark Completed</button>
                  )}
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", color: "var(--dim)", paddingBottom: "8px", borderBottom: "1px solid var(--bdr3)", marginBottom: "10px" }}>Planning Details</div>
                  
                  <div style={{ display: "flex", marginBottom: "10px" }}>
                    <div style={{ width: "110px", flexShrink: 0, fontSize: "11px", fontWeight: 500, color: "var(--dim)" }}>Requested by</div>
                    <div style={{ flex: 1, fontSize: "12px", color: "var(--text)" }}>{selectedChange.requestedBy}</div>
                  </div>
                  
                  <div style={{ display: "flex", marginBottom: "10px" }}>
                    <div style={{ width: "110px", flexShrink: 0, fontSize: "11px", fontWeight: 500, color: "var(--dim)" }}>Approved by</div>
                    <div style={{ flex: 1, fontSize: "12px", color: "var(--text)" }}>{selectedChange.approvedBy ?? "Pending CAB"}</div>
                  </div>

                  <div style={{ display: "flex", marginBottom: "10px" }}>
                    <div style={{ width: "110px", flexShrink: 0, fontSize: "11px", fontWeight: 500, color: "var(--dim)" }}>Configuration item</div>
                    <div style={{ flex: 1, fontSize: "12px", color: "var(--brand)", cursor: "pointer", textDecoration: "underline" }}>{selectedChange.system}</div>
                  </div>

                  <div style={{ display: "flex", marginBottom: "10px" }}>
                    <div style={{ width: "110px", flexShrink: 0, fontSize: "11px", fontWeight: 500, color: "var(--dim)" }}>Planned window</div>
                    <div style={{ flex: 1, fontSize: "12px", color: "var(--text)", fontFamily: "'IBM Plex Mono', monospace" }}>{selectedChange.window}</div>
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", color: "var(--dim)", paddingBottom: "8px", borderBottom: "1px solid var(--bdr3)", marginBottom: "10px" }}>Implementation</div>
                  <div style={{ fontSize: "12px", color: "var(--text)", lineHeight: "1.5", background: "var(--bg3)", padding: "10px", borderRadius: "var(--r3)" }}>
                    {selectedChange.description}
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", color: "var(--success)", paddingBottom: "8px", borderBottom: "1px solid var(--success-bg)", marginBottom: "10px" }}>Testing & Validation</div>
                  <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "var(--text)", lineHeight: "1.5" }}>
                    {selectedChange.tests.map((test, idx) => (
                      <li key={idx} style={{ marginBottom: "4px" }}>{test}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", color: "var(--danger)", paddingBottom: "8px", borderBottom: "1px solid var(--danger-bg)", marginBottom: "10px" }}>Rollback Strategy</div>
                  <div style={{ fontSize: "12px", color: "var(--danger)", lineHeight: "1.5", background: "var(--danger-bg)", padding: "10px", borderRadius: "var(--r3)", borderLeft: "3px solid var(--danger)" }}>
                    {selectedChange.rollback}
                  </div>
                </div>

                <button style={{ width: "100%", padding: "8px", borderRadius: "var(--r3)", border: "1px solid var(--brand)", background: "var(--brand)", fontSize: "12px", fontWeight: 600, color: "#fff", cursor: "pointer", marginTop: "10px" }}>
                  Open Full Record
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px", background: "var(--bg2)", borderTop: "1px solid var(--bdr)", fontSize: "11px", color: "var(--dim)" }}>
          <span>1–{visibleChanges.length} of {CHANGES.length}</span>
          <div style={{ display: "flex", gap: "4px" }}>
            <button style={{ width: "28px", height: "28px", borderRadius: "var(--r3)", border: "1px solid var(--bdr)", background: "var(--bg2)", fontSize: "11px", color: "var(--text3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>‹</button>
            <button style={{ width: "28px", height: "28px", borderRadius: "var(--r3)", border: "1px solid var(--brand)", background: "var(--brand)", fontSize: "11px", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>1</button>
            <button style={{ width: "28px", height: "28px", borderRadius: "var(--r3)", border: "1px solid var(--bdr)", background: "var(--bg2)", fontSize: "11px", color: "var(--text3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>›</button>
          </div>
        </div>

      </div>
    </PageFrame>
  );
}

