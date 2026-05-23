import type { ReactNode } from "react";

export function DashPanel({
  title, icon: Icon, iconColor = "#3b82f6",
  action, accentTop, children, noPad,
}: {
  title: string;
  icon: React.ElementType;
  iconColor?: string;
  action?: ReactNode;
  accentTop?: string;
  children: ReactNode;
  noPad?: boolean;
}) {
  return (
    <div style={{
      background: "var(--le-card)",
      border: "1px solid var(--le-border)",
      borderRadius: 12,
      overflow: "hidden",
      ...(accentTop ? { borderTop: `3px solid ${accentTop}` } : {}),
    }}>
      <div style={{
        background: "#0f172a",
        padding: "11px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <span style={{
          display: "flex", alignItems: "center", gap: 8,
          fontSize: 11, fontWeight: 800, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "#e2e8f0",
        }}>
          <Icon size={13} color={iconColor} />
          {title}
        </span>
        {action}
      </div>
      <div style={noPad ? undefined : { padding: 16 }}>{children}</div>
    </div>
  );
}

export function HeroBanner({ icon: Icon, iconBg = "#f97316", title, subtitle, pills, actions, children }: {
  icon: React.ElementType; iconBg?: string;
  title: string; subtitle: string;
  pills?: ReactNode; actions?: ReactNode; children?: ReactNode;
}) {
  return (
    <div style={{
      background: "linear-gradient(135deg,#0f172a 60%,#1e3a5f)",
      border: "1px solid #1e3a8a",
      borderRadius: 14, padding: "20px 24px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ background: iconBg, borderRadius: 8, padding: "4px 6px", display: "flex" }}>
              <Icon size={18} color="#fff" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#f8fafc" }}>{title}</span>
          </div>
          <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: pills ? 14 : 0 }}>{subtitle}</p>
          {pills}
        </div>
        {actions && <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function KpiGrid({ items }: { items: { label: string; value: string | number; sub: string; icon: React.ElementType; color: string; trend?: string }[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14 }}>
      {items.map((k, i) => (
        <div key={i} style={{ background: "var(--le-card)", border: "1px solid var(--le-border)", borderRadius: 12, padding: "16px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--le-muted)" }}>{k.label}</span>
            <k.icon size={15} color={k.color} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "var(--le-text)", lineHeight: 1, marginBottom: 4 }}>{k.value}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: "var(--le-muted)" }}>{k.sub}</span>
            {k.trend && <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 10, background: k.trend.startsWith("+") ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", color: k.trend.startsWith("+") ? "#f87171" : "#34d399" }}>{k.trend}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
