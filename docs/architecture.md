# Architecture — ArgusTradeOps System

## Logical flow

```text
Trading apps / OMS / RMS / API Gateway
        │
        ├── Metrics ──► Prometheus ──► Alertmanager ──┐
        │                                               │
        └── Logs ─────► ELK (Filebeat/Fluent → ES) ───┼──► ArgusTradeOps backend
                                                      │
        Audit DB / change tickets / operator notes ───┘
                              │
                              ▼
                    Incident + RCA + Compliance DB
                    (PostgreSQL)
                              │
                              ▼
              React dashboard + PDF/report exports
```

## Services (target)

| Service      | Role |
| ------------ | ---- |
| **Backend**  | REST APIs, auth (Keycloak JWT), integrations (Prometheus, Elasticsearch, Alertmanager webhook), workflows |
| **RCA engine** | Pulls time-bounded metrics/logs/events; generates RCA narrative and PDF |
| **Frontend** | Dashboards, filters, exports |

## Security

- OIDC / Keycloak for RBAC; secrets via Vault (or equivalent).
- On-prem Kubernetes; NGINX Ingress; persistent volumes for Postgres and evidence.

## Next implementation steps

1. Backend project with PostgreSQL schema (incidents, RCAs, evidence, compliance entities).
2. Alertmanager webhook → incident rules (including **5-minute** sustained conditions).
3. Elasticsearch and Prometheus query modules with read-only service accounts.
4. RCA worker deployment and object storage for PDFs.
