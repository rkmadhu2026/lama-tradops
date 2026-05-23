import { useState, useCallback } from "react";
import { PageFrame } from "@/components/layout/PageFrame";
import { DashPanel } from "@/components/ui/DashPanel";
import { ThemePicker } from "@/components/settings/ThemePicker";
import {
  Bell,
  Building2,
  Gauge,
  Layers,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Settings as SettingsIcon,
  Workflow,
  Database,
  Check,
} from "lucide-react";
import {
  loadIntegrations,
  saveIntegrations,
  type IntegrationSettings,
} from "@/lib/integrationStorage";

function SettingSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 30 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 20, paddingBottom: 12, borderBottom: "1px solid var(--le-border)" }}>
        <div style={{ width: 40, height: 40, borderRadius: 8, background: "rgba(59, 130, 246, 0.15)", color: "#3b82f6", display: "flex", alignItems: "center", flexShrink: 0, justifyContent: "center" }}>
          <Icon size={18} />
        </div>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: "var(--le-text)", letterSpacing: "-0.2px" }}>
            {title}
          </h2>
          <p style={{ fontSize: 11, color: "var(--le-muted)", marginTop: 2, fontWeight: 500 }}>
            {description}
          </p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
    </div>
  );
}

interface InputRowProps {
  label: string;
  description?: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  type?: string;
}
function InputRow({
  label,
  description,
  value,
  onChange,
  placeholder,
  type = "text",
}: InputRowProps) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "1fr 2fr",
      gap: 20,
      padding: "16px",
      borderRadius: 10,
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid var(--le-border)",
      transition: "all 0.15s",
    }}>
      <div>
        <label style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>
          {label}
        </label>
        {description && (
          <p style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--le-muted)", marginTop: 4 }}>
            {description}
          </p>
        )}
      </div>
      <div>
        <input
          type={type}
          style={{
            width: "100%",
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid var(--le-border)",
            borderRadius: 8,
            padding: "10px 14px",
            fontSize: 12,
            color: "var(--le-text)",
            outline: "none",
            transition: "all 0.15s",
          }}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

export function Settings() {
  const [cfg, setCfg] = useState<IntegrationSettings>(() => loadIntegrations());
  const [activeTab, setActiveTab] = useState("general");
  const [savedBanner, setSavedBanner] = useState(false);

  const patch = useCallback(
    <K extends keyof IntegrationSettings>(
      key: K,
      sub: Partial<IntegrationSettings[K]>,
    ) => {
      setCfg((prev) => ({ ...prev, [key]: { ...prev[key], ...sub } }));
    },
    [],
  );

  const handleSave = () => {
    saveIntegrations(cfg);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const tabs = [
    { id: "general", label: "Display & Interface", icon: SettingsIcon },
    { id: "tenants", label: "Organization Units", icon: Building2 },
    { id: "integrations", label: "Distributed Systems", icon: Workflow },
    { id: "security", label: "Security & Access", icon: ShieldCheck },
  ];

  return (
    <PageFrame
      title="System Preferences"
      subtitle="Distributed telemetry configuration, organizational hierarchy, and security posture management."
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: 20, alignItems: "start" }}>
        {/* Sidebar Navigation */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ padding: "0 10px", fontSize: 10, fontWeight: 800, textTransform: "uppercase", color: "var(--le-muted)", letterSpacing: "0.1em" }}>
            Configuration Console
          </div>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 16px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                background: activeTab === tab.id ? "#3b82f6" : "rgba(255,255,255,0.03)",
                color: activeTab === tab.id ? "#fff" : "var(--le-muted)",
                transition: "all 0.15s",
              }}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--le-border)" }}>
            <button
              onClick={handleSave}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                padding: "14px",
                background: savedBanner ? "#10b981" : "#1e293b",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {savedBanner ? <Check size={14} /> : <Database size={14} />}
              {savedBanner ? "Configuration Synced" : "Persist Changes"}
            </button>
            {savedBanner && (
              <p style={{ color: "#10b981", fontSize: 9, textAlign: "center", marginTop: 8, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Settings applied to node clusters
              </p>
            )}
          </div>
        </div>

        {/* Content Area */}
        <DashPanel title="System Configuration Editor" icon={SettingsIcon} iconColor="#3b82f6">
          {/* GENERAL TAB */}
          {activeTab === "general" && (
            <div>
              <SettingSection
                title="Interface & Experience"
                description="Global visual parameters and dashboard design language."
                icon={Sparkles}
              >
                <div style={{ padding: "16px", borderRadius: 10, background: "rgba(15, 23, 42, 0.4)", border: "1px solid var(--le-border)" }}>
                  <ThemePicker />
                </div>
              </SettingSection>

              <SettingSection
                title="Alert Routing (Webhooks)"
                description="Primary channel for high-severity telemetry distribution."
                icon={Bell}
              >
                <InputRow
                  label="Slack Webhook Endpoint"
                  description="Incident narrative streaming"
                  value={cfg.slack.webhookUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("slack", { webhookUrl: e.target.value })
                  }
                  type="password"
                  placeholder="https://hooks.slack.com/services/..."
                />
                <InputRow
                  label="SMTP Dispatch Host"
                  description="Secondary alert failover"
                  value={cfg.smtp.host}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("smtp", { host: e.target.value })
                  }
                />
              </SettingSection>
            </div>
          )}

          {/* TENANTS TAB */}
          {activeTab === "tenants" && (
            <div>
              <SettingSection
                title="Unit Management"
                description="Logical segmentation of distributed organizational units."
                icon={Building2}
              >
                <InputRow
                  label="Active Logic Unit"
                  description="Primary operational context"
                  value={cfg.multiTenant.activeTenantId}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("multiTenant", { activeTenantId: e.target.value })
                  }
                />
                <div style={{ marginTop: 20, padding: "16px", borderRadius: 10, background: "rgba(15, 23, 42, 0.4)", border: "1px solid var(--le-border)" }}>
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 16, justifyContent: "space-between" }}>
                    <h3 style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", color: "var(--le-muted)", letterSpacing: "0.1em" }}>
                      Node Hierarchies
                    </h3>
                    <button style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 10,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      background: "rgba(59,130,246,0.15)",
                      color: "#3b82f6",
                      border: "1px solid rgba(59,130,246,0.3)",
                      padding: "6px 12px",
                      borderRadius: 20,
                      cursor: "pointer",
                    }}>
                      <Plus size={12} /> Register Unit
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {cfg.multiTenant.tenants.map((t) => (
                      <div
                        key={t.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "12px 16px",
                          background: "rgba(255,255,255,0.02)",
                          borderRadius: 8,
                          border: "1px solid var(--le-border)",
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--le-text)" }}>
                            {t.name}
                          </span>
                          <span style={{ fontSize: 9, color: "var(--le-muted)", fontFamily: "monospace", marginTop: 2 }}>
                            {t.id}
                          </span>
                        </div>
                        <button style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--le-muted)",
                          padding: 6,
                          borderRadius: 6,
                          transition: "color 0.15s",
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "#ef4444"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "var(--le-muted)"; }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </SettingSection>
            </div>
          )}

          {/* INTEGRATIONS TAB */}
          {activeTab === "integrations" && (
            <div>
              <SettingSection
                title="Telemetry Streams (Prometheus)"
                description="Live performance vector aggregation endpoints."
                icon={Gauge}
              >
                <InputRow
                  label="Aggregation Host"
                  value={cfg.prometheus.baseUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("prometheus", { baseUrl: e.target.value })
                  }
                />
                <InputRow
                  label="Visualization Proxy"
                  value={cfg.grafana.baseUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("grafana", { baseUrl: e.target.value })
                  }
                />
              </SettingSection>

              <SettingSection
                title="Logging Fabric (ELK)"
                description="Unstructured forensic log distribution pipelines."
                icon={Layers}
              >
                <InputRow
                  label="Ingress Gateway"
                  value={cfg.elasticsearch.baseUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("elasticsearch", { baseUrl: e.target.value })
                  }
                />
                <InputRow
                  label="Global Index Root"
                  description="Standard: argustradeops-*"
                  value={cfg.elasticsearch.indexPrefix}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("elasticsearch", { indexPrefix: e.target.value })
                  }
                />
              </SettingSection>

              <SettingSection
                title="Intelligence Layer (AI)"
                description="Local neural synthesis for automated forensic RCA."
                icon={Sparkles}
              >
                <InputRow
                  label="Ollama Node Address"
                  value={cfg.ollama.baseUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("ollama", { baseUrl: e.target.value })
                  }
                />
                <InputRow
                  label="Synthesis Model"
                  description="llama3-ops / mistral-pro"
                  value={cfg.ollama.model}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("ollama", { model: e.target.value })
                  }
                />
              </SettingSection>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === "security" && (
            <div>
              <SettingSection
                title="Identity & IAM"
                description="Team identity orchestration and SSO protocols."
                icon={ShieldCheck}
              >
                <InputRow
                  label="IAM Issuer Endpoint"
                  value={cfg.keycloak.baseUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("keycloak", { baseUrl: e.target.value })
                  }
                />
                <InputRow
                  label="Security Realm"
                  value={cfg.keycloak.realm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("keycloak", { realm: e.target.value })
                  }
                />
                <InputRow
                  label="Identity Client ID"
                  value={cfg.keycloak.clientId}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("keycloak", { clientId: e.target.value })
                  }
                />
              </SettingSection>

              <SettingSection
                title="Secrets Vault"
                description="Encrypted credential management for distributed nodes."
                icon={Lock}
              >
                <InputRow
                  label="Vault Node Address"
                  value={cfg.vault.address}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    patch("vault", { address: e.target.value })
                  }
                  placeholder="https://vault.internal:8200"
                />
              </SettingSection>
            </div>
          )}
        </DashPanel>
      </div>
    </PageFrame>
  );
}
