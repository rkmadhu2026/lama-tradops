import { theme } from "@/theme/theme";
import type {
  ExchangeCode,
  Incident,
  LatencyPoint,
  OverviewStats,
  QueuePoint,
} from "@/types";

const exchanges: ExchangeCode[] = ["NSE", "NFO", "BSE", "BFO"];

function minutesAgo(m: number): string {
  return new Date(Date.now() - m * 60_000).toISOString();
}

export function getOverviewStats(): OverviewStats {
  return {
    apiErrorRatePct: 2.1,
    requestsPerSec: 4200,
    cpuPct: 62,
    memoryPct: 71,
    activeIncidents: 2,
    glitchRisk: "warning",
  };
}

export function getLatencySeries(hours = 12): LatencyPoint[] {
  const out: LatencyPoint[] = [];
  for (let i = hours; i >= 0; i--) {
    const t = new Date(Date.now() - i * 3600_000).toISOString();
    const base = 40 + Math.sin(i / 2) * 25 + (i < 3 ? 80 : 0);
    const ex = exchanges[i % exchanges.length];
    out.push({
      time: t,
      p50: Math.round(base * 0.4),
      p95: Math.round(base * 0.85),
      p99: Math.round(base * 1.2),
      exchange: ex,
    });
  }
  return out;
}

export function getQueueSeries(): QueuePoint[] {
  const threshold = 5000;
  const out: QueuePoint[] = [];
  for (let i = 24; i >= 0; i--) {
    const t = new Date(Date.now() - i * 3600_000).toISOString();
    const wave = 2800 + Math.sin(i / 3) * 1200 + (i === 2 ? 3200 : 0);
    out.push({
      time: t,
      depth: Math.round(wave),
      threshold,
    });
  }
  return out;
}

export function getIncidents(): Incident[] {
  return [
    {
      id: "INC-2026-0142",
      systemAffected: "OMS — order ingress",
      exchange: "NSE",
      startTime: minutesAgo(340),
      endTime: minutesAgo(120),
      durationMinutes: 220,
      severity: "critical",
      impact: "Elevated API latency; subset of orders delayed",
      status: "RCA Pending",
    },
    {
      id: "INC-2026-0141",
      systemAffected: "API Gateway",
      exchange: "NFO",
      startTime: minutesAgo(600),
      endTime: minutesAgo(540),
      durationMinutes: 60,
      severity: "high",
      impact: "504 spike during rollover window",
      status: "Closed",
    },
  ];
}

export function exchangeColor(code: ExchangeCode): string {
  return theme.exchange[code];
}
