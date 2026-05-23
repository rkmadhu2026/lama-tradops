-- ── ArgusTradOps — Seed Data (Dev/Demo) ─────────────────────────────────────

-- Tenant
INSERT INTO tenants (id, name, plan) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Finspot Technology', 'enterprise')
ON CONFLICT DO NOTHING;

-- Users
INSERT INTO users (tenant_id, email, name, role) VALUES
    ('11111111-1111-1111-1111-111111111111', 'arugs@finspot.in',   'Arugs',    'superadmin'),
    ('11111111-1111-1111-1111-111111111111', 'hoysala@finspot.in', 'Hoysala',  'admin'),
    ('11111111-1111-1111-1111-111111111111', 'siva@finspot.in',    'Siva',     'engineer')
ON CONFLICT DO NOTHING;

-- FIX Sessions
INSERT INTO fix_sessions (id, tenant_id, exchange, host, port, sender_comp, target_comp) VALUES
    ('NSE_FIX_01', '11111111-1111-1111-1111-111111111111', 'NSE', '10.1.1.10', 7001, 'FINSPOT', 'NSE'),
    ('NSE_FIX_02', '11111111-1111-1111-1111-111111111111', 'NSE', '10.1.1.11', 7002, 'FINSPOT', 'NSE'),
    ('BSE_FIX_01', '11111111-1111-1111-1111-111111111111', 'BSE', '10.1.2.10', 7001, 'FINSPOT', 'BSE'),
    ('NFO_FIX_01', '11111111-1111-1111-1111-111111111111', 'NFO', '10.1.3.10', 7001, 'FINSPOT', 'NFO'),
    ('MCX_FIX_01', '11111111-1111-1111-1111-111111111111', 'MCX', '10.1.4.10', 7001, 'FINSPOT', 'MCX'),
    ('BFO_FIX_01', '11111111-1111-1111-1111-111111111111', 'BFO', '10.1.5.10', 7001, 'FINSPOT', 'BFO')
ON CONFLICT DO NOTHING;

-- Compliance Items
INSERT INTO compliance_items (tenant_id, section, item, frequency, status, last_submitted, due) VALUES
    ('11111111-1111-1111-1111-111111111111', 'System Audit',    'System Capacity Report',          'Monthly',    'PASS',    '2025-05-01', NULL),
    ('11111111-1111-1111-1111-111111111111', 'System Audit',    'Uptime SLA Report (99.9%)',        'Monthly',    'PASS',    '2025-05-01', NULL),
    ('11111111-1111-1111-1111-111111111111', 'Cyber Audit',     'Vulnerability Assessment',         'Quarterly',  'WARN',    '2025-03-01', '2025-06-30'),
    ('11111111-1111-1111-1111-111111111111', 'Cyber Audit',     'Penetration Test Report',          'Annually',   'PASS',    '2025-01-15', NULL),
    ('11111111-1111-1111-1111-111111111111', 'LAMA',            'API Latency Compliance',           'Monthly',    'PASS',    '2025-05-01', NULL),
    ('11111111-1111-1111-1111-111111111111', 'LAMA',            'LAMA Monthly Report Upload',       'Monthly',    'PASS',    '2025-05-01', NULL),
    ('11111111-1111-1111-1111-111111111111', 'Glitch Reporting','Market Glitch Report',             'As Required','PASS',    '2025-04-22', NULL),
    ('11111111-1111-1111-1111-111111111111', 'DR BCP',          'DR Drill Completion',              'Quarterly',  'PASS',    '2025-04-01', NULL),
    ('11111111-1111-1111-1111-111111111111', 'DR BCP',          'BCP Document Update',              'Annually',   'PENDING', NULL,          '2025-06-30')
ON CONFLICT DO NOTHING;

-- Incidents
INSERT INTO incidents (id, tenant_id, severity, title, module, state, owner, created_at) VALUES
    ('INC-0931', '11111111-1111-1111-1111-111111111111', 'P1', 'NFO FIX high reject rate — tick-size rule change', 'FIX',        'Investigating', 'Arugs',   now() - interval '14 minutes'),
    ('INC-0930', '11111111-1111-1111-1111-111111111111', 'P2', 'Market Data feed lag > 50ms — NSE EQ',             'MarketData', 'Mitigated',     'Hoysala', now() - interval '2 hours'),
    ('INC-0929', '11111111-1111-1111-1111-111111111111', 'P2', 'OMS queue depth spike — 847 pending orders',       'OMS',        'Mitigated',     'Siva',    now() - interval '4 hours'),
    ('INC-0928', '11111111-1111-1111-1111-111111111111', 'P3', 'Exchange RTT degraded — MCX co-lo',                'Exchange',   'Resolved',      'Arugs',   now() - interval '6 hours')
ON CONFLICT DO NOTHING;

-- Change Requests
INSERT INTO change_requests (id, tenant_id, type, title, risk, state, owner, due) VALUES
    ('CR-2041', '11111111-1111-1111-1111-111111111111', 'Normal',    'Upgrade FIX Engine to v4.2.1',          'High',   'APPROVED',     'Arugs',   '2025-05-20'),
    ('CR-2040', '11111111-1111-1111-1111-111111111111', 'Normal',    'PostgreSQL 16 → 17 upgrade',            'High',   'PENDING',      'Hoysala', '2025-05-22'),
    ('CR-2039', '11111111-1111-1111-1111-111111111111', 'Standard',  'Add NSE co-lo monitoring node',         'Medium', 'IN PROGRESS',  'Siva',    '2025-05-18'),
    ('CR-2038', '11111111-1111-1111-1111-111111111111', 'Emergency', 'price-validator:v2.4.1 hotfix deploy',  'Medium', 'COMPLETED',    'Arugs',   '2025-05-17'),
    ('CR-2037', '11111111-1111-1111-1111-111111111111', 'Normal',    'Keycloak RBAC policy update',           'Low',    'APPROVED',     'Hoysala', '2025-05-25'),
    ('CR-2036', '11111111-1111-1111-1111-111111111111', 'Standard',  'Prometheus retention policy change',    'Low',    'COMPLETED',    'Siva',    '2025-05-15')
ON CONFLICT DO NOTHING;

-- CMDB Assets
INSERT INTO cmdb_assets (id, tenant_id, type, role, ip, os, cpu, ram, status) VALUES
    ('NODE-01', '11111111-1111-1111-1111-111111111111', 'Bare-Metal',  'K8s Master', '10.1.0.10', 'Ubuntu 24.04', '56c', '256GB', 'UP'),
    ('NODE-02', '11111111-1111-1111-1111-111111111111', 'Bare-Metal',  'K8s Worker', '10.1.0.11', 'Ubuntu 24.04', '32c', '128GB', 'UP'),
    ('NODE-03', '11111111-1111-1111-1111-111111111111', 'Bare-Metal',  'K8s Worker', '10.1.0.12', 'Ubuntu 24.04', '32c', '128GB', 'UP'),
    ('NODE-04', '11111111-1111-1111-1111-111111111111', 'Bare-Metal',  'K8s Worker', '10.1.0.13', 'Ubuntu 24.04', '32c', '128GB', 'DEGRADED'),
    ('SW-TOR',  '11111111-1111-1111-1111-111111111111', 'Switch',      'ToR Spine',  '10.0.0.1',  'Cisco NX-OS',  '—',  '—',     'UP'),
    ('PG-01',   '11111111-1111-1111-1111-111111111111', 'Pod/Service', 'PostgreSQL', '10.96.4.12','Container',     '8c', '32GB',  'UP'),
    ('OMS-01',  '11111111-1111-1111-1111-111111111111', 'Pod/Service', 'OMS Engine', '10.96.1.3', 'Container',     '4c', '16GB',  'UP'),
    ('FIX-01',  '11111111-1111-1111-1111-111111111111', 'Pod/Service', 'FIX Router', '10.96.1.8', 'Container',     '4c', '8GB',   'DEGRADED')
ON CONFLICT DO NOTHING;

-- DR Drills
INSERT INTO dr_drills (tenant_id, drill_date, type, rto_minutes, rpo_minutes, status, conducted_by) VALUES
    ('11111111-1111-1111-1111-111111111111', '2025-04-01', 'Full Failover', 4.2, 1.1, 'PASS',    'Arugs'),
    ('11111111-1111-1111-1111-111111111111', '2025-01-15', 'Partial',       6.8, 2.3, 'PASS',    'Hoysala'),
    ('11111111-1111-1111-1111-111111111111', '2024-10-10', 'Full Failover', 9.1, 3.0, 'PARTIAL', 'Arugs'),
    ('11111111-1111-1111-1111-111111111111', '2024-07-05', 'Tabletop',     NULL, NULL, 'PASS',    'Siva')
ON CONFLICT DO NOTHING;

-- CVEs
INSERT INTO cves (id, component, cvss, status, due) VALUES
    ('CVE-2024-3094',  'OpenSSH 8.x',         10.0, 'PATCHED',     NULL),
    ('CVE-2024-21626', 'runc <1.1.12',          8.6, 'PATCHED',     NULL),
    ('CVE-2024-1086',  'Linux Kernel <6.4',     7.8, 'OPEN',        '2025-06-15'),
    ('CVE-2023-44487', 'HTTP/2 (nginx)',         7.5, 'PATCHED',     NULL),
    ('CVE-2024-6387',  'OpenSSH regreSSHion',   8.1, 'IN PROGRESS', '2025-06-10')
ON CONFLICT DO NOTHING;

-- Runbooks
INSERT INTO runbooks (id, tenant_id, name, trigger_expr, st2_ref) VALUES
    ('RB-201', '11111111-1111-1111-1111-111111111111', 'FIX Session Auto-Reconnect',  'fix.session.down',     'finspot.fix_reconnect'),
    ('RB-202', '11111111-1111-1111-1111-111111111111', 'OMS Queue Drain Alert',       'oms.queue.depth>500',  'finspot.oms_drain'),
    ('RB-203', '11111111-1111-1111-1111-111111111111', 'Market Feed Failover',        'feed.lag>50ms',        'finspot.feed_failover'),
    ('RB-204', '11111111-1111-1111-1111-111111111111', 'K8s Pod Restart & Notify',   'pod.crashloop',        'finspot.pod_restart'),
    ('RB-205', '11111111-1111-1111-1111-111111111111', 'NSE LAMA Report Upload',      'cron.monthly',         'finspot.lama_upload'),
    ('RB-206', '11111111-1111-1111-1111-111111111111', 'SSL Cert Renewal',            'cert.expiry<30d',      'finspot.cert_renew')
ON CONFLICT DO NOTHING;
