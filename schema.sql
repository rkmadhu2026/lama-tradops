-- ============================================================
-- ArgusTradOps — PostgreSQL Schema
-- DB: argustradops
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- fast text search

-- ── TENANTS ──────────────────────────────────────────────────────────────────
CREATE TABLE tenants (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name         TEXT NOT NULL UNIQUE,
    plan         TEXT NOT NULL DEFAULT 'basic' CHECK (plan IN ('basic','pro','enterprise')),
    active       BOOLEAN NOT NULL DEFAULT true,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── USERS ─────────────────────────────────────────────────────────────────────
CREATE TABLE users (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id    UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email        TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    role         TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('superadmin','admin','engineer','viewer')),
    keycloak_id  TEXT UNIQUE,
    active       BOOLEAN NOT NULL DEFAULT true,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_tenant ON users(tenant_id);

-- ── INCIDENTS ─────────────────────────────────────────────────────────────────
CREATE TABLE incidents (
    id              TEXT PRIMARY KEY,                -- INC-XXXX
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    severity        TEXT NOT NULL CHECK (severity IN ('P1','P2','P3','P4')),
    title           TEXT NOT NULL,
    description     TEXT,
    module          TEXT NOT NULL,                  -- OMS | RMS | FIX | MarketData | ...
    state           TEXT NOT NULL DEFAULT 'Investigating'
                        CHECK (state IN ('Investigating','Mitigated','Resolved','Closed')),
    owner           TEXT,
    age_minutes     INTEGER GENERATED ALWAYS AS
                        (EXTRACT(EPOCH FROM (now() - created_at)) / 60)::INTEGER STORED,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at     TIMESTAMPTZ,
    mttr_minutes    NUMERIC(8,2) GENERATED ALWAYS AS
                        (CASE WHEN resolved_at IS NOT NULL
                            THEN EXTRACT(EPOCH FROM (resolved_at - created_at)) / 60
                            ELSE NULL END) STORED,
    tags            TEXT[] DEFAULT '{}',
    rca_summary     TEXT,                           -- populated by AI RCA engine
    postmortem_url  TEXT
);
CREATE INDEX idx_incidents_tenant   ON incidents(tenant_id);
CREATE INDEX idx_incidents_state    ON incidents(state);
CREATE INDEX idx_incidents_severity ON incidents(severity);
CREATE INDEX idx_incidents_created  ON incidents(created_at DESC);

-- ── INCIDENT TIMELINE ─────────────────────────────────────────────────────────
CREATE TABLE incident_events (
    id           BIGSERIAL PRIMARY KEY,
    incident_id  TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    actor        TEXT NOT NULL,
    action       TEXT NOT NULL,
    kind         TEXT NOT NULL CHECK (kind IN ('alert','rca','action','fix','note')),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_inc_events_incident ON incident_events(incident_id, created_at);

-- ── COMPLIANCE ────────────────────────────────────────────────────────────────
CREATE TABLE compliance_items (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id        UUID NOT NULL REFERENCES tenants(id),
    section          TEXT NOT NULL,                 -- System Audit | Cyber Audit | LAMA | ...
    item             TEXT NOT NULL,
    frequency        TEXT NOT NULL,                 -- Daily | Monthly | Quarterly | Annually
    status           TEXT NOT NULL DEFAULT 'PENDING'
                         CHECK (status IN ('PASS','WARN','PENDING','FAIL')),
    last_submitted   DATE,
    due              DATE,
    evidence_url     TEXT,
    notes            TEXT,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_compliance_tenant  ON compliance_items(tenant_id);
CREATE INDEX idx_compliance_section ON compliance_items(section);
CREATE INDEX idx_compliance_status  ON compliance_items(status);

-- ── NSE LAMA METRICS (historical) ────────────────────────────────────────────
CREATE TABLE lama_snapshots (
    id            BIGSERIAL PRIMARY KEY,
    tenant_id     UUID NOT NULL REFERENCES tenants(id),
    api_path      TEXT NOT NULL,
    p50_ms        NUMERIC(10,3),
    p95_ms        NUMERIC(10,3),
    p99_ms        NUMERIC(10,3),
    rps           INTEGER,
    threshold_ms  INTEGER NOT NULL,
    compliant     BOOLEAN NOT NULL,
    captured_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lama_tenant_time ON lama_snapshots(tenant_id, captured_at DESC);
-- Retention: delete rows older than 90 days (run via cron or pg_partman)

-- ── FIX SESSIONS (config) ─────────────────────────────────────────────────────
CREATE TABLE fix_sessions (
    id           TEXT PRIMARY KEY,                  -- NSE_FIX_01
    tenant_id    UUID NOT NULL REFERENCES tenants(id),
    exchange     TEXT NOT NULL,
    host         TEXT NOT NULL,
    port         INTEGER,
    sender_comp  TEXT,
    target_comp  TEXT,
    fix_version  TEXT DEFAULT 'FIX.4.4',
    active       BOOLEAN NOT NULL DEFAULT true,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_fix_tenant ON fix_sessions(tenant_id);

-- ── CHANGE REQUESTS ───────────────────────────────────────────────────────────
CREATE TABLE change_requests (
    id            TEXT PRIMARY KEY,                 -- CR-XXXX
    tenant_id     UUID NOT NULL REFERENCES tenants(id),
    type          TEXT NOT NULL CHECK (type IN ('Normal','Standard','Emergency')),
    title         TEXT NOT NULL,
    description   TEXT,
    risk          TEXT NOT NULL CHECK (risk IN ('Low','Medium','High','Critical')),
    state         TEXT NOT NULL DEFAULT 'PENDING'
                       CHECK (state IN ('PENDING','APPROVED','IN PROGRESS','COMPLETED','REJECTED','WITHDRAWN')),
    owner         TEXT NOT NULL,
    approver      TEXT,
    due           DATE,
    approved_at   TIMESTAMPTZ,
    completed_at  TIMESTAMPTZ,
    rollback_plan TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cr_tenant  ON change_requests(tenant_id);
CREATE INDEX idx_cr_state   ON change_requests(state);
CREATE INDEX idx_cr_created ON change_requests(created_at DESC);

-- ── CMDB ASSETS ───────────────────────────────────────────────────────────────
CREATE TABLE cmdb_assets (
    id           TEXT PRIMARY KEY,                  -- NODE-01 | SW-TOR | PG-01
    tenant_id    UUID NOT NULL REFERENCES tenants(id),
    type         TEXT NOT NULL,                     -- Bare-Metal | Switch | Pod/Service | VM
    role         TEXT NOT NULL,
    ip           TEXT,
    os           TEXT,
    cpu          TEXT,
    ram          TEXT,
    status       TEXT NOT NULL DEFAULT 'UP' CHECK (status IN ('UP','DEGRADED','DOWN','DECOMMISSIONED')),
    last_seen    TIMESTAMPTZ,
    meta         JSONB DEFAULT '{}'
);
CREATE INDEX idx_cmdb_tenant ON cmdb_assets(tenant_id);
CREATE INDEX idx_cmdb_status ON cmdb_assets(status);

-- ── CMDB SERVICE DEPENDENCIES ─────────────────────────────────────────────────
CREATE TABLE service_deps (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   UUID NOT NULL REFERENCES tenants(id),
    service     TEXT NOT NULL,
    depends_on  TEXT NOT NULL,
    UNIQUE (tenant_id, service, depends_on)
);

-- ── DR DRILLS ─────────────────────────────────────────────────────────────────
CREATE TABLE dr_drills (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    drill_date      DATE NOT NULL,
    type            TEXT NOT NULL,                  -- Full Failover | Partial | Tabletop
    rto_minutes     NUMERIC(6,2),
    rpo_minutes     NUMERIC(6,2),
    status          TEXT NOT NULL CHECK (status IN ('PASS','FAIL','PARTIAL')),
    notes           TEXT,
    conducted_by    TEXT
);
CREATE INDEX idx_dr_tenant ON dr_drills(tenant_id, drill_date DESC);

-- ── SECURITY CVEs ─────────────────────────────────────────────────────────────
CREATE TABLE cves (
    id           TEXT PRIMARY KEY,                  -- CVE-YYYY-NNNNN
    component    TEXT NOT NULL,
    cvss         NUMERIC(4,1) NOT NULL,
    status       TEXT NOT NULL DEFAULT 'OPEN'
                      CHECK (status IN ('OPEN','IN PROGRESS','PATCHED','ACCEPTED')),
    due          DATE,
    notes        TEXT,
    discovered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    patched_at   TIMESTAMPTZ
);

-- ── AUTOMATION RUNBOOK DEFINITIONS ────────────────────────────────────────────
CREATE TABLE runbooks (
    id           TEXT PRIMARY KEY,                  -- RB-201
    tenant_id    UUID NOT NULL REFERENCES tenants(id),
    name         TEXT NOT NULL,
    trigger_expr TEXT NOT NULL,                     -- Prometheus alert / cron
    st2_ref      TEXT,                              -- StackStorm action reference
    active       BOOLEAN NOT NULL DEFAULT true,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── RUNBOOK EXECUTIONS ────────────────────────────────────────────────────────
CREATE TABLE runbook_executions (
    id             BIGSERIAL PRIMARY KEY,
    runbook_id     TEXT NOT NULL REFERENCES runbooks(id),
    tenant_id      UUID NOT NULL REFERENCES tenants(id),
    status         TEXT NOT NULL CHECK (status IN ('SUCCESS','FAILED','RUNNING','PENDING')),
    started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at   TIMESTAMPTZ,
    output         TEXT,
    triggered_by   TEXT                             -- alert name | cron | manual
);
CREATE INDEX idx_runbook_exec_tenant ON runbook_executions(tenant_id, started_at DESC);

-- ── AUDIT LOG ─────────────────────────────────────────────────────────────────
CREATE TABLE audit_log (
    id           BIGSERIAL PRIMARY KEY,
    tenant_id    UUID NOT NULL REFERENCES tenants(id),
    user_id      UUID REFERENCES users(id),
    action       TEXT NOT NULL,
    resource     TEXT NOT NULL,
    resource_id  TEXT,
    ip           TEXT,
    user_agent   TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_tenant_time ON audit_log(tenant_id, created_at DESC);

-- ── VIEWS ──────────────────────────────────────────────────────────────────────

-- Open incident summary per tenant
CREATE VIEW v_open_incidents AS
SELECT
    tenant_id,
    severity,
    COUNT(*)                                        AS count,
    AVG(age_minutes)                                AS avg_age_min,
    MAX(age_minutes)                                AS max_age_min
FROM incidents
WHERE state NOT IN ('Resolved','Closed')
GROUP BY tenant_id, severity;

-- Compliance health per tenant
CREATE VIEW v_compliance_health AS
SELECT
    tenant_id,
    COUNT(*) FILTER (WHERE status = 'PASS')         AS passed,
    COUNT(*) FILTER (WHERE status = 'WARN')         AS warned,
    COUNT(*) FILTER (WHERE status = 'FAIL')         AS failed,
    COUNT(*) FILTER (WHERE status = 'PENDING')      AS pending,
    COUNT(*)                                        AS total,
    ROUND(COUNT(*) FILTER (WHERE status = 'PASS')::NUMERIC / NULLIF(COUNT(*),0) * 100, 1) AS score_pct
FROM compliance_items
GROUP BY tenant_id;

-- MTTR per month per tenant
CREATE VIEW v_mttr_monthly AS
SELECT
    tenant_id,
    DATE_TRUNC('month', created_at)                 AS month,
    COUNT(*)                                        AS incidents,
    ROUND(AVG(mttr_minutes), 2)                     AS avg_mttr_min,
    COUNT(*) FILTER (WHERE severity = 'P1')         AS p1_count
FROM incidents
WHERE resolved_at IS NOT NULL
GROUP BY tenant_id, DATE_TRUNC('month', created_at)
ORDER BY month DESC;
