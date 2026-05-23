import { Navigate, Route, Routes, Outlet } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { CapacityPlanning } from "@/pages/CapacityPlanning";
import { ChangeManagement } from "@/pages/ChangeManagement";
import { ComplianceAudit } from "@/pages/ComplianceAudit";
import { DRBCPStatus } from "@/pages/DRBCPStatus";
import { EvidenceLocker } from "@/pages/EvidenceLocker";
import { Incidents } from "@/pages/Incidents";
import { LatencyDashboard } from "@/pages/LatencyDashboard";
import { OverviewDashboard } from "@/pages/OverviewDashboard";
import { QueueMonitoring } from "@/pages/QueueMonitoring";
import { RCAReports } from "@/pages/RCAReports";
import { Reports } from "@/pages/Reports";
import { Settings } from "@/pages/Settings";
import { VAPTTracker } from "@/pages/VAPTTracker";
import { LiveLogs } from "@/pages/LiveLogs";
import { MyDashboard } from "@/pages/MyDashboard";
import { OMSMonitor } from "@/pages/OMSMonitor";
import { RMSMonitor } from "@/pages/RMSMonitor";
import { FIXSessions } from "@/pages/FIXSessions";
import { MarketData } from "@/pages/MarketData";
import { ExchangeRTT } from "@/pages/ExchangeRTT";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { Login } from "@/pages/Login";

function RequireAuth() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
    <NotificationProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<OverviewDashboard />} />
        <Route path="/me" element={<MyDashboard />} />
        <Route path="/oms" element={<OMSMonitor />} />
        <Route path="/rms" element={<RMSMonitor />} />
        <Route path="/fix" element={<FIXSessions />} />
        <Route path="/market-data" element={<MarketData />} />
        <Route path="/exchange-rtt" element={<ExchangeRTT />} />
        <Route path="/latency" element={<LatencyDashboard />} />
        <Route path="/queues" element={<QueueMonitoring />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/rca" element={<RCAReports />} />
        <Route path="/compliance" element={<ComplianceAudit />} />
        <Route path="/vapt" element={<VAPTTracker />} />
        <Route path="/dr-bcp" element={<DRBCPStatus />} />
        <Route path="/changes" element={<ChangeManagement />} />
        <Route path="/capacity" element={<CapacityPlanning />} />
        <Route path="/evidence" element={<EvidenceLocker />} />
        <Route path="/logs" element={<LiveLogs />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </NotificationProvider>
    </AuthProvider>
  );
}
