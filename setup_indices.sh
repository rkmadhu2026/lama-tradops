#!/usr/bin/env bash
# ── ArgusTradOps — Elasticsearch Index Setup ──────────────────────────────────
# Run once after Elasticsearch is ready:
#   bash elasticsearch/setup_indices.sh

ES="${ELASTICSEARCH_URL:-http://localhost:9200}"

echo "▶  Creating ArgusTradOps Elasticsearch indices..."

# ── 1. Incidents ──────────────────────────────────────────────────────────────
curl -sX PUT "$ES/argustradops-incidents-000001" -H 'Content-Type: application/json' -d '{
  "aliases": { "argustradops-incidents": { "is_write_index": true } },
  "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": {
    "properties": {
      "id":          { "type": "keyword" },
      "tenant_id":   { "type": "keyword" },
      "severity":    { "type": "keyword" },
      "title":       { "type": "text", "fields": { "keyword": { "type": "keyword" } } },
      "module":      { "type": "keyword" },
      "state":       { "type": "keyword" },
      "owner":       { "type": "keyword" },
      "age_minutes": { "type": "integer" },
      "created_at":  { "type": "date" },
      "resolved_at": { "type": "date" },
      "tags":        { "type": "keyword" },
      "rca_summary": { "type": "text" }
    }
  }
}' && echo " ✓ incidents"

# ── 2. Compliance ─────────────────────────────────────────────────────────────
curl -sX PUT "$ES/argustradops-compliance" -H 'Content-Type: application/json' -d '{
  "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": {
    "properties": {
      "tenant_id":      { "type": "keyword" },
      "section":        { "type": "keyword" },
      "item":           { "type": "text",    "fields": { "keyword": { "type": "keyword" } } },
      "status":         { "type": "keyword" },
      "frequency":      { "type": "keyword" },
      "last_submitted": { "type": "date",    "format": "yyyy-MM-dd" },
      "due":            { "type": "date",    "format": "yyyy-MM-dd" },
      "evidence_url":   { "type": "keyword" },
      "updated_at":     { "type": "date" }
    }
  }
}' && echo " ✓ compliance"

# ── 3. Change Requests ────────────────────────────────────────────────────────
curl -sX PUT "$ES/argustradops-changes" -H 'Content-Type: application/json' -d '{
  "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": {
    "properties": {
      "id":           { "type": "keyword" },
      "tenant_id":    { "type": "keyword" },
      "type":         { "type": "keyword" },
      "title":        { "type": "text", "fields": { "keyword": { "type": "keyword" } } },
      "risk":         { "type": "keyword" },
      "state":        { "type": "keyword" },
      "owner":        { "type": "keyword" },
      "approver":     { "type": "keyword" },
      "due":          { "type": "date", "format": "yyyy-MM-dd||MMM dd" },
      "created_at":   { "type": "date" },
      "completed_at": { "type": "date" }
    }
  }
}' && echo " ✓ changes"

# ── 4. Security Events ────────────────────────────────────────────────────────
curl -sX PUT "$ES/_index_template/argustradops-security" -H 'Content-Type: application/json' -d '{
  "index_patterns": ["argustradops-security-*"],
  "template": {
    "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
    "mappings": {
      "properties": {
        "@timestamp":  { "type": "date" },
        "tenant_id":   { "type": "keyword" },
        "event_type":  { "type": "keyword" },
        "source_ip":   { "type": "ip" },
        "target":      { "type": "keyword" },
        "severity":    { "type": "keyword" },
        "action":      { "type": "keyword" },
        "rule":        { "type": "keyword" },
        "geo": {
          "properties": {
            "country": { "type": "keyword" },
            "city":    { "type": "keyword" },
            "lat":     { "type": "float" },
            "lon":     { "type": "float" }
          }
        }
      }
    }
  }
}' && echo " ✓ security template"

# ── 5. DR Drills ──────────────────────────────────────────────────────────────
curl -sX PUT "$ES/argustradops-dr-drills" -H 'Content-Type: application/json' -d '{
  "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": {
    "properties": {
      "tenant_id":     { "type": "keyword" },
      "date":          { "type": "date", "format": "yyyy-MM-dd" },
      "type":          { "type": "keyword" },
      "rto_minutes":   { "type": "float" },
      "rpo_minutes":   { "type": "float" },
      "status":        { "type": "keyword" },
      "conducted_by":  { "type": "keyword" },
      "notes":         { "type": "text" }
    }
  }
}' && echo " ✓ dr-drills"

# ── 6. CVEs ───────────────────────────────────────────────────────────────────
curl -sX PUT "$ES/argustradops-cves" -H 'Content-Type: application/json' -d '{
  "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
  "mappings": {
    "properties": {
      "id":            { "type": "keyword" },
      "component":     { "type": "text", "fields": { "keyword": { "type": "keyword" } } },
      "cvss":          { "type": "float" },
      "status":        { "type": "keyword" },
      "due":           { "type": "date", "format": "yyyy-MM-dd" },
      "discovered_at": { "type": "date" },
      "patched_at":    { "type": "date" }
    }
  }
}' && echo " ✓ cves"

# ── 7. ILM Policy — security events (30-day rollover) ────────────────────────
curl -sX PUT "$ES/_ilm/policy/argustradops-security-policy" -H 'Content-Type: application/json' -d '{
  "policy": {
    "phases": {
      "hot":    { "actions": { "rollover": { "max_age": "30d", "max_size": "10gb" } } },
      "warm":   { "min_age": "30d",  "actions": { "shrink": { "number_of_shards": 1 } } },
      "delete": { "min_age": "90d",  "actions": { "delete": {} } }
    }
  }
}' && echo " ✓ ILM policy"

echo ""
echo "✅  All indices created. Seed data from postgres/seed.sql."
