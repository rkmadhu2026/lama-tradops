import { useState, useEffect } from "react";
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Zap, Activity, AlertTriangle, XCircle, Server, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PageFrame } from "@/components/layout/PageFrame";
import { HeroBanner, DashPanel, KpiGrid } from "@/components/ui/DashPanel";
import { TOOLTIP_STYLE } from "@/components/ui/dashboardStyles";
import { ordersData, omsLatData } from "@/services/mockTradingData";

export function OMSMonitor() {
  const [live, setLive] = useState({ orders: 4521, lat: 1.2 });
  const [logs, setLogs] = useState<{ id: string; txt: string; ok: boolean; ts: string }[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setLive({ orders: Math.floor(3900 + Math.random() * 1100), lat: +(1.0 + Math.random() * 0.6).toFixed(2) });
      if (Math.random() > 0.4) {
        setLogs(prev => {
          const ok = Math.random() > 0.1;
          return [{ id: Math.random().toString(36).substr(2, 6), txt: ok ? "Order accepted via API" : "Order rejected (Rate Limit)", ok, ts: new Date().toLocaleTimeString() }, ...prev].slice(0, 8);
        });
      }
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <PageFrame title="OMS Monitor" subtitle="Order Management System Ingress and Processing Telemetry">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        <HeroBanner icon={Monitor} iconBg="#3b82f6"
          title="OMS Monitor"
          subtitle="Order Management System — Ingress, processing latency and rejection telemetry"
          actions={
            <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 20, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", animation: "pulse 1.5s infinite" }} />
              <span style={{ fontSize: 12, fontWeight: 800, color: "#34d399" }}>Live Telemetry Active</span>
            </span>
          } />

        <KpiGrid items={[
          { label: "Orders / sec", value: live.orders.toLocaleString(), sub: "Live Ingress", icon: Zap, color: "#3b82f6", trend: "+3.2%" },
          { label: "OMS Latency p95", value: `${live.lat}ms`, sub: "Target: <5ms", icon: Activity, color: "#a855f7", trend: "-1.1%" },
          { label: "Queue Depth", value: "234", sub: "Target: <500", icon: AlertTriangle, color: "#f59e0b", trend: "+12%" },
          { label: "Rejected Orders", value: "12", sub: "Last 1 hour", icon: XCircle, color: "#ef4444", trend: "-5%" },
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
          <DashPanel title="Orders / Second (10m)" icon={Zap} iconColor="#3b82f6"
            action={<span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, fontWeight: 800, color: "#34d399", padding: "3px 10px", borderRadius: 20, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />Live Stream
            </span>}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={ordersData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gOms" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--le-border)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <ReferenceLine y={5000} stroke="#f59e0b" strokeDasharray="5 3" strokeWidth={1} />
                <Area type="monotone" dataKey="v" name="Orders/s" stroke="#3b82f6" fill="url(#gOms)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </DashPanel>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <DashPanel title="OMS Latency p95 (ms)" icon={Activity} iconColor="#a855f7">
              <ResponsiveContainer width="100%" height={110}>
                <AreaChart data={omsLatData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gLat" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="t" hide />
                  <YAxis hide />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="v" name="Latency (ms)" stroke="#a855f7" fill="url(#gLat)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </DashPanel>

            <DashPanel title="Ingress Stream" icon={Server} iconColor="#38bdf8" noPad>
              <div style={{ maxHeight: 140, overflowY: "auto" }}>
                <AnimatePresence>
                  {logs.length === 0 && (
                    <div style={{ padding: "24px 16px", textAlign: "center", fontSize: 11, color: "var(--le-muted)", fontWeight: 600 }}>Awaiting telemetry...</div>
                  )}
                  {logs.map(lg => (
                    <motion.div key={lg.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid var(--le-border)" }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: lg.ok ? "#10b981" : "#ef4444", flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 11, fontFamily: "monospace", fontWeight: 700, color: "var(--le-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lg.txt}</span>
                      <span style={{ fontSize: 9, fontFamily: "monospace", color: "var(--le-muted)" }}>{lg.ts}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </DashPanel>
          </div>
        </div>
      </motion.div>
    </PageFrame>
  );
}
