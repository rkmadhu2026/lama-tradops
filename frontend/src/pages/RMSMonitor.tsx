import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { TooltipValueType } from "recharts";
import { AlertTriangle, HardDrive, Percent, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { marginData } from "@/services/mockTradingData";

const limits = [
  { broker: "Zerodha",  limit: 500, used: 420, pct: 84 },
  { broker: "Upstox",   limit: 300, used: 295, pct: 98 },
  { broker: "Groww",    limit: 200, used: 110, pct: 55 },
  { broker: "AngelOne", limit: 400, used: 310, pct: 77 },
];

export function RMSMonitor() {
  return (
    <PageFrame title="RMS Monitor" subtitle="Risk Management System and Margin Utilization">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={ShieldCheck} iconBg="#10b981"
          title="RMS Monitor"
          subtitle="Risk Management System — Margin utilisation, exposure limits and RMS rejections"
          actions={
            <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 20, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444" }} />
              <span style={{ fontSize: 12, fontWeight: 800, color: "#fca5a5" }}>Upstox at 98% — Critical</span>
            </span>
          } />

        <KpiGrid items={[
          { label: "Margin Utilisation", value: "84%", sub: "Global Average", icon: Percent, color: "#3b82f6", trend: "+2.4%" },
          { label: "Critical Limits", value: "1", sub: "Upstox nearing 100%", icon: AlertTriangle, color: "#ef4444", trend: "+1" },
          { label: "Total Exposure", value: "₹1,400C", sub: "Gross exposure", icon: HardDrive, color: "#a855f7", trend: "+12C" },
          { label: "Blocked Orders", value: "45", sub: "RMS rejections (1h)", icon: ShieldAlert, color: "#f59e0b", trend: "-5" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
          <DashPanel title="Margin Utilisation Trend (10m)" icon={Percent} iconColor="#10b981">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={marginData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gMargin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} domain={[60, 105]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value: TooltipValueType | undefined) => [`${value ?? ""}%`, "Margin %"]} />
                <ReferenceLine y={90} stroke="#f59e0b" strokeDasharray="5 3" label={{ value: "Warn 90%", fill: "#f59e0b", fontSize: 9 }} />
                <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="5 3" label={{ value: "Limit 100%", fill: "#ef4444", fontSize: 9 }} />
                <Area type="monotone" dataKey="v" name="Margin %" stroke="#10b981" fill="url(#gMargin)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </DashPanel>

          <DashPanel title="Broker Exposure" icon={HardDrive} iconColor="#f59e0b">
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {limits.map(l => {
                const isCrit = l.pct > 90, isWarn = l.pct > 75 && !isCrit;
                const color = isCrit ? "#ef4444" : isWarn ? "#f59e0b" : "#10b981";
                return (
                  <div key={l.broker}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>{l.broker}</div>
                        <div style={{ fontSize: 10, color: "var(--le-muted)" }}>₹{l.used}C / ₹{l.limit}C</div>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, color, padding: "2px 8px", borderRadius: 6, background: `${color}15`, border: `1px solid ${color}30` }}>{l.pct}%</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${l.pct}%`, background: color, borderRadius: 4, transition: "width 1s ease" }}>
                        {isCrit && <div style={{ width: "100%", height: "100%", background: "rgba(255,255,255,0.2)", animation: "pulse 1s infinite" }} />}
                      </div>
                    </div>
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
