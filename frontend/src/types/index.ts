import type { ExchangeCode } from "@/theme/theme";

export type { ExchangeCode };

export type IncidentStatus =
  | "Detected"
  | "Acknowledged"
  | "Investigating"
  | "Mitigation Applied"
  | "RCA Pending"
  | "RCA Completed"
  | "Closed";

export type Severity = "critical" | "high" | "medium" | "low";

export interface Incident {
  id: string;
  systemAffected: string;
  exchange: ExchangeCode;
  startTime: string;
  endTime: string | null;
  durationMinutes: number;
  severity: Severity;
  impact: string;
  status: IncidentStatus;
}

export type AlertLevel = "info" | "warn" | "critical";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  level: AlertLevel;
  timestamp: Date;
  read: boolean;
}

export interface LatencyPoint {
  time: string;
  p50: number;
  p95: number;
  p99: number;
  exchange: ExchangeCode;
}

export interface QueuePoint {
  time: string;
  depth: number;
  threshold: number;
}

export interface OverviewStats {
  apiErrorRatePct: number;
  requestsPerSec: number;
  cpuPct: number;
  memoryPct: number;
  activeIncidents: number;
  glitchRisk: "healthy" | "warning" | "breach";
}
