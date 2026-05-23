# ArgusTradeOps System — Product Blueprint

## Vision

Build an **on-premise DevOps + AIOps + Compliance** platform for trading firms that:

- Monitors trading apps, OMS/RMS, API gateways, Kubernetes, servers, networks, databases, logs, audit streams, and DR/BCP readiness.
- Detects glitches and operational anomalies, drives incident lifecycle and RCA, and maintains **audit-ready evidence**.
- Aligns with exchange expectations on sustained outages (**≥ 5 minutes** as a technical glitch criterion), capacity (**≥ 1.5× peak**, alerts near **70%** utilization), and periodic audits / DR drills.

## Core modules

1. **Real-time monitoring** — Prometheus, exporters, app and gateway metrics.
2. **Real-time logs** — ELK stack, structured app and audit logs.
3. **Glitch detection engine** — Rule-based correlation (duration, CPU, latency, queues, error rates).
4. **Incident management** — Full lifecycle from detection through RCA to closure.
5. **RCA automation** — Inputs from metrics, logs, K8s, alerts; Markdown/PDF outputs.
6. **Evidence locker** — Screenshots, queries, alerts, change tickets, notes.
7. **NSE compliance reports** — Preliminary, RCA, system/cyber audit, VAPT, ATR, capacity, DR drill exports.
8. **Audit & VAPT tracker** — Findings, severity, deadlines, closure.
9. **Change management** — Approvals, windows, rollback, validation trail.
10. **DR / BCP tracker** — Health, RTO/RPO, drills, approvals.

## Reference architecture

See [architecture.md](./architecture.md).

## UI theme

Brand primary `#2563EB`, secondary `#0F172A`, accent `#F97316`; exchange accents NSE/NFO/BSE/BFO; severity and status palettes per deployment theme file in `frontend/src/theme/theme.ts`.
