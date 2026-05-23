/**
 * API façade: Connects to the real REST backend.
 * Gracefully falls back to mock data if the backend is offline so the dashboard remains functional.
 */
import {
  getIncidents as mockIncidents,
  getLatencySeries as mockLatency,
  getOverviewStats as mockOverview,
  getQueueSeries as mockQueue,
} from "@/services/mockData";
import type {
  Incident,
  LatencyPoint,
  OverviewStats,
  QueuePoint,
} from "@/types";

// Configured to point to the backend service. (Usually 30081 if frontend is 30082)
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://172.16.0.77:30081/api/v1";

export async function fetchOverviewStats(): Promise<OverviewStats> {
  try {
    const res = await fetch(`${API_BASE}/overview`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("API Error");
    return await res.json();
  } catch (err) {
    console.warn("Backend API unavailable, utilizing local telemetry generator", err);
    return mockOverview();
  }
}

export async function fetchLatencySeries(
  hours?: number,
): Promise<LatencyPoint[]> {
  try {
    const res = await fetch(`${API_BASE}/latency?hours=${hours ?? 12}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("API Error");
    return await res.json();
  } catch (err) {
    console.warn("Backend API unavailable, utilizing local telemetry generator", err);
    return mockLatency(hours ?? 12);
  }
}

export async function fetchQueueSeries(): Promise<QueuePoint[]> {
  try {
    const res = await fetch(`${API_BASE}/queues`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("API Error");
    return await res.json();
  } catch (err) {
    console.warn("Backend API unavailable, utilizing local telemetry generator", err);
    return mockQueue();
  }
}

export async function fetchIncidents(): Promise<Incident[]> {
  try {
    const res = await fetch(`${API_BASE}/incidents`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("API Error");
    return await res.json();
  } catch (err) {
    console.warn("Backend API unavailable, utilizing local telemetry generator", err);
    return mockIncidents();
  }
}
