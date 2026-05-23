import { useState } from "react";
import {
  Activity, AlertTriangle, Archive, BarChart3, ClipboardList,
  Gauge, Layers, User, LayoutDashboard, LineChart, Server,
  Settings, ShieldCheck, ShieldHalf, TerminalSquare, Monitor,
  Wifi, Radio, Globe, ChevronLeft, ChevronRight,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { ThemePicker } from "@/components/settings/ThemePicker";

type NavItem = {
  to: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: "red" | "amber" | "blue";
};

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { to: "/me", label: "My Dashboard", icon: User },
      { to: "/", label: "Global Overview", icon: LayoutDashboard },
    ],
  },
  {
    title: "Service Management",
    items: [
      { to: "/incidents", label: "Incident Overview", icon: AlertTriangle },
      { to: "/incidents", label: "Glitch Incidents", icon: AlertTriangle, badge: "4", badgeColor: "red" },
      { to: "/rca", label: "RCA Reports", icon: ClipboardList },
      { to: "/changes", label: "Change Management", icon: Activity },
      { to: "/compliance", label: "Compliance Audit", icon: ShieldCheck },
    ],
  },
  {
    title: "Trading Ops",
    items: [
      { to: "/oms", label: "OMS Monitor", icon: Monitor },
      { to: "/rms", label: "RMS Monitor", icon: ShieldHalf },
      { to: "/fix", label: "FIX Sessions", icon: Wifi, badge: "!", badgeColor: "amber" },
      { to: "/market-data", label: "Market Data", icon: Radio },
      { to: "/exchange-rtt", label: "Exchange RTT", icon: Globe },
      { to: "/latency", label: "LAMA Latency", icon: LineChart },
      { to: "/queues", label: "Queue Monitoring", icon: Layers },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { to: "/vapt", label: "VAPT Tracker", icon: ShieldHalf },
      { to: "/capacity", label: "Capacity Planning", icon: Gauge },
    ],
  },
  {
    title: "Infrastructure",
    items: [
      { to: "/dr-bcp", label: "DR / BCP", icon: Server },
    ],
  },
  {
    title: "Operations",
    items: [
      { to: "/evidence", label: "Evidence Locker", icon: Archive },
      { to: "/logs", label: "Live Logs", icon: TerminalSquare },
      { to: "/settings", label: "Integrations", icon: Settings },
      { to: "/reports", label: "Reports", icon: BarChart3 },
    ],
  },
];

const BADGE_COLORS = {
  red:   { bg: "#ef4444", text: "#fff" },
  amber: { bg: "#f59e0b", text: "#fff" },
  blue:  { bg: "#3b82f6", text: "#fff" },
};

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      style={{
        width: collapsed ? 64 : 240,
        minWidth: collapsed ? 64 : 240,
        display: "flex",
        flexDirection: "column",
        background: "var(--le-sidebar-bg)",
        borderRight: "1px solid var(--le-border)",
        transition: "width 0.25s ease, min-width 0.25s ease",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* ── Logo ── */}
      <div style={{
        padding: collapsed ? "18px 0" : "18px 20px",
        borderBottom: "1px solid var(--le-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "space-between",
        gap: 10,
        flexShrink: 0,
      }}>
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg, var(--le-primary), var(--le-accent))",
              boxShadow: "0 4px 12px -2px var(--le-primary)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <LayoutDashboard size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 900, color: "var(--le-text)", lineHeight: 1.1 }}>
                IT Service<span style={{ color: "var(--le-primary)" }}>Management</span>
              </div>
              <div style={{ fontSize: 9, fontWeight: 700, color: "var(--le-muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Enterprise Platform
              </div>
            </div>
            {/* ITSM pill */}
            <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: "color-mix(in srgb, var(--le-primary) 15%, transparent)", color: "var(--le-primary)", border: "1px solid color-mix(in srgb, var(--le-primary) 30%, transparent)", letterSpacing: "0.08em" }}>
              ITSM
            </span>
          </div>
        )}

        {collapsed && (
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, var(--le-primary), var(--le-accent))", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LayoutDashboard size={16} color="#fff" />
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "12px 0" }}>
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} style={{ marginBottom: 4 }}>
            {/* Section label */}
            {!collapsed && (
              <div style={{
                padding: "8px 16px 4px",
                fontSize: 10, fontWeight: 700,
                color: "#334155",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}>
                {section.title}
              </div>
            )}

            {section.items.map(({ to, label, icon: Icon, badge, badgeColor = "red" }) => (
              <NavLink
                key={`${to}-${label}`}
                to={to}
                end={to === "/"}
                title={collapsed ? label : undefined}
                style={{ textDecoration: "none", display: "block" }}
              >
                {({ isActive }) => (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: collapsed ? "9px 0" : "8px 16px",
                    justifyContent: collapsed ? "center" : "flex-start",
                    cursor: "pointer",
                    position: "relative",
                    borderLeft: isActive ? "3px solid var(--le-primary)" : "3px solid transparent",
                    background: isActive ? "var(--le-nav-active)" : "transparent",
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                  onMouseEnter={e => { 
                    if (!isActive) {
                      (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.04)";
                      (e.currentTarget as HTMLDivElement).style.paddingLeft = collapsed ? "0" : "20px";
                    } 
                  }}
                  onMouseLeave={e => { 
                    if (!isActive) {
                      (e.currentTarget as HTMLDivElement).style.background = "transparent";
                      (e.currentTarget as HTMLDivElement).style.paddingLeft = collapsed ? "0" : "16px";
                    }
                  }}
                  >
                    <Icon
                      size={16}
                      color={isActive ? "var(--le-primary)" : "var(--le-sidebar-muted)"}
                      style={{ flexShrink: 0 }}
                    />
                    {!collapsed && (
                      <>
                        <span style={{
                          flex: 1,
                          fontSize: 13,
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? "#e2e8f0" : "#94a3b8",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}>
                          {label}
                        </span>
                        {badge && (
                          <span style={{
                            fontSize: 10, fontWeight: 800,
                            padding: "1px 7px", borderRadius: 10,
                            background: BADGE_COLORS[badgeColor].bg,
                            color: BADGE_COLORS[badgeColor].text,
                            flexShrink: 0,
                          }}>
                            {badge}
                          </span>
                        )}
                      </>
                    )}

                    {/* collapsed badge dot */}
                    {collapsed && badge && (
                      <span style={{
                        position: "absolute", top: 6, right: 6,
                        width: 7, height: 7, borderRadius: "50%",
                        background: BADGE_COLORS[badgeColor].bg,
                      }} />
                    )}
                  </div>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* ── Theme picker ── */}
      {!collapsed && (
        <div style={{ borderTop: "1px solid var(--le-border)", padding: "12px 16px" }}>
          <ThemePicker compact />
        </div>
      )}

      {/* ── User profile ── */}
      <div style={{
        borderTop: "1px solid var(--le-border)",
        padding: collapsed ? "12px 0" : "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "space-between",
        gap: 10,
        flexShrink: 0,
      }}>
        {/* Avatar */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--le-primary), var(--le-accent))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 900, color: "#fff", flexShrink: 0,
          }}>
            A
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", lineHeight: 1.2 }}>Argus Admin</div>
              <div style={{ fontSize: 10, color: "var(--le-sidebar-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Operator</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <ChevronRight size={14} color="var(--le-sidebar-muted)" />
        )}
      </div>

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(c => !c)}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        style={{
          padding: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start",
          gap: 8,
          background: "none",
          border: "none",
          borderTop: "1px solid var(--le-border)",
          cursor: "pointer",
          color: "var(--le-sidebar-muted)",
          fontSize: 11,
          fontWeight: 700,
          width: "100%",
          transition: "color 0.15s",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--le-sidebar-text)"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--le-sidebar-muted)"; }}
      >
        {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /><span>Collapse</span></>}
      </button>
    </aside>
  );
}
