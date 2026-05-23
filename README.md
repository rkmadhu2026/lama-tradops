# ArgusTradOps

**Real-Time Trading Infrastructure Observability, AI RCA, LAMA Monitoring & NSE Compliance Platform**

Built by Finspot Technology — Bangalore

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER / MOBILE                         │
│              React + Vite + Tailwind (17 modules)               │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS / WSS
┌────────────────────────▼────────────────────────────────────────┐
│                   nginx (Ingress)                               │
│         /api/* → FastAPI    /ws/* → WS    /* → SPA             │
└──────────┬─────────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────────┐
│              FastAPI Backend  (8000)                            │
│  REST + WebSocket · Async · Redis cache · K8s RBAC             │
└──┬──────────┬──────────┬───────────┬──────────┬───────────────┘
   │          │          │           │          │
   ▼          ▼          ▼           ▼          ▼
Prometheus Elastic   Kubernetes  StackStorm   AWX
(metrics)  Search    API          (runbooks)  (Ansible)
           (logs,
            incidents,
            compliance)
           │
           ▼
         Jaeger
         (traces via OTel)
```

### Data Flow
- **Live metrics** — Prometheus PromQL → FastAPI → WebSocket → frontend (2s push)
- **Incidents / Compliance / Changes** — Elasticsearch indices → FastAPI REST
- **CMDB / Pods / Nodes** — Kubernetes API (in-cluster) → FastAPI
- **Runbooks** — StackStorm API → FastAPI
- **Ansible jobs** — AWX API → FastAPI
- **Traces** — Services → OTel Collector → Jaeger
- **Logs** — Services → OTel Collector → Elasticsearch
- **Alerts** — Prometheus → Alertmanager → PagerDuty + Slack

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS + Recharts |
| Backend | FastAPI + uvicorn (4 workers) |
| Cache | Redis 7 (allkeys-lru, 256MB) |
| Database | PostgreSQL 17 (24 tables, 3 views) |
| Metrics | Prometheus + Node Exporter + custom exporters |
| Logs | Elasticsearch 8 + OTel Collector |
| Traces | Jaeger + OpenTelemetry |
| Automation | StackStorm + Ansible AWX |
| Auth | Keycloak (RBAC) |
| Infra | Bare-metal Kubernetes (Finspot cluster) |
| CI/CD | GitHub Actions + Helm + ArgoCD |
| Alerts | Alertmanager → PagerDuty + Slack |

---

## UI Modules (17)

| Module | Data Source |
|---|---|
| Dashboard | Prometheus live |
| OMS Monitor | Prometheus |
| RMS Monitor | Prometheus |
| FIX Sessions | Prometheus per-session |
| Market Data | Prometheus |
| Exchange RTT | Prometheus |
| AI RCA Engine | Ollama + Prometheus + Elasticsearch |
| LAMA Monitor | Prometheus histogram_quantile |
| Active Incidents | Elasticsearch |
| NSE Compliance | Elasticsearch |
| DR / BCP | Elasticsearch + Prometheus |
| Security Analytics | Elasticsearch + Prometheus |
| CMDB | Kubernetes API + Jaeger |
| Change Management | Elasticsearch |
| Capacity Planning | Prometheus + Kubernetes API |
| Automation | StackStorm API + AWX API |
| War Room | All sources (composite) |

---

## Quickstart — Local Dev

```bash
# 1. Clone
git clone https://github.com/finspot/argustradops
cd argustradops

# 2. Configure
cp argustradops.env.example .env
# Edit .env with your actual URLs and tokens

# 3. Start full stack
make dev

# 4. Setup databases
make db-migrate db-seed    # PostgreSQL
make es-setup              # Elasticsearch indices

# 5. Open
open http://localhost:3000
```

---

## Deploy to Kubernetes

```bash
# 1. Build and push images
make push TAG=1.0.0

# 2. Create K8s secret
make create-secret NAMESPACE=finspot

# 3. Create Elasticsearch indices
ELASTICSEARCH_URL=http://elasticsearch.finspot.svc.cluster.local:9200 \
  make es-setup

# 4. Deploy via Helm
make deploy TAG=1.0.0 NAMESPACE=finspot

# 5. Verify
make k8s-status
make test-api
```

---

## Prometheus Metrics Required

Your OMS / RMS / FIX services must expose these metrics:

```
# OMS
oms_orders_total (counter, labels: client, exchange)
oms_request_duration_seconds (histogram)
oms_queue_depth (gauge)
oms_orders_dropped_total (counter)

# RMS
rms_margin_utilisation_ratio (gauge, labels: exchange)
rms_exposure_used_crore (gauge, labels: exchange)
rms_risk_breach_total (counter)
rms_active_positions (gauge)
rms_kill_switch_total (counter)

# FIX
fix_session_connected (gauge, labels: session, exchange)
fix_session_latency_ms (gauge, labels: session)
fix_session_rtt_ms (gauge, labels: session, exchange)
fix_session_rejects_total (counter, labels: session)
fix_session_orders_total (counter, labels: session)
fix_session_seq_in (gauge, labels: session)
fix_session_seq_out (gauge, labels: session)

# Market Data
marketdata_feed_connected (gauge, labels: feed)
marketdata_feed_lag_ms (gauge, labels: feed)
marketdata_packet_loss_total (counter, labels: feed)

# LAMA (standard http_* metrics with path label)
http_requests_total (counter, labels: path)
http_request_duration_ms_bucket (histogram, labels: path)
lama_threshold_ms (gauge, labels: path)

# Security / Compliance
security_events_total (counter, labels: event_type, severity)
security_failed_logins_total (counter, labels: source_ip)
argustradops_threat_score (gauge)
argustradops_compliance_score (gauge)
argustradops_compliance_checks (gauge, labels: status)
```

---

## Directory Structure

```
argustradops/
├── Dockerfile.api              FastAPI Docker image
├── Dockerfile.frontend         React/nginx Docker image
├── nginx.conf                  nginx SPA + proxy config
├── docker-compose.yml          Local dev stack
├── Makefile                    Dev + deploy commands
├── argustradops_api.py         FastAPI backend
├── argustradops_client.js      Frontend API hooks
├── argustradops.env.example    Environment template
├── argustradops_requirements.txt
├── postgres/
│   ├── schema.sql              24 tables, 3 views
│   └── seed.sql                Dev seed data
├── prometheus/
│   ├── prometheus.yml          Scrape configs
│   ├── alerts.yml              Alert rules (all modules)
│   └── alertmanager.yml        PagerDuty + Slack routing
├── elasticsearch/
│   └── setup_indices.sh        Index + ILM setup
├── k8s/
│   ├── base.yaml               Namespace, secrets, OTel DaemonSet
│   └── otel-collector.yaml     OTel Collector config
├── helm/argustradops/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       ├── _helpers.tpl
│       ├── api-deployment.yaml
│       ├── all-resources.yaml  (Frontend, Services, Ingress, HPA, PDB, RBAC)
│       └── configmap.yaml
└── .github/
    └── workflows/
        └── deploy.yml          CI/CD pipeline
```

---

## NSE LAMA Thresholds

| API Endpoint | Threshold (p99) |
|---|---|
| /orders | 10ms |
| /quotes | 5ms |
| /positions | 15ms |
| /rms/check | 5ms |
| /fix/route | 3ms |

---

## Team

- **Arugs** — Platform Architect / Incident Commander
- **Hoysala B.** — Infra / K8s Lead
- **Siva K.** — Network / FIX Lead
