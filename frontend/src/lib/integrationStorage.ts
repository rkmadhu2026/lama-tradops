/** Saved locally until backend settings API exists */
export const STORAGE_KEY_INTEGRATIONS =
  "argustradeops-integrations-v1" as const;
const STORAGE_KEY_INTEGRATIONS_LEGACY = "linkedeye-integrations-v1";

/** One row per member firm / org — backend enforces row-level isolation by tenant id */
export type TenantRecord = {
  id: string;
  name: string;
  slug: string;
};

export type IntegrationSettings = {
  keycloak: {
    baseUrl: string;
    realm: string;
    clientId: string;
    redirectUri: string;
    postLogoutRedirectUri: string;
    scopes: string;
  };
  multiTenant: {
    /** JWT claim Keycloak (or IdP) maps to tenant id — e.g. tenant_id, org_id */
    jwtTenantClaim: string;
    /** Send X-Tenant-ID (or configurable) on API calls once backend is wired */
    sendTenantHeader: boolean;
    apiTenantHeaderName: string;
    activeTenantId: string;
    tenants: TenantRecord[];
  };
  prometheus: { baseUrl: string; scrapeIntervalSec: string };
  grafana: { baseUrl: string };
  elasticsearch: { baseUrl: string; indexPrefix: string };
  logstash: { beatsPort: string };
  alertmanager: { baseUrl: string; webhookPath: string };
  vault: { address: string };
  ollama: { baseUrl: string; model: string };
  slack: { webhookUrl: string };
  smtp: { host: string; port: string; from: string };
  postgres: { notice: string };
};

export const DEFAULT_INTEGRATIONS: IntegrationSettings = {
  keycloak: {
    baseUrl: "",
    realm: "argustradeops",
    clientId: "argustradeops-ui",
    redirectUri:
      typeof window !== "undefined"
        ? `${window.location.origin}/`
        : "http://localhost:5173/",
    postLogoutRedirectUri:
      typeof window !== "undefined"
        ? `${window.location.origin}/`
        : "http://localhost:5173/",
    scopes: "openid profile email",
  },
  multiTenant: {
    jwtTenantClaim: "tenant_id",
    sendTenantHeader: true,
    apiTenantHeaderName: "X-Tenant-ID",
    activeTenantId: "tenant-default",
    tenants: [
      { id: "tenant-default", name: "Default member firm", slug: "default" },
    ],
  },
  prometheus: {
    baseUrl: "http://prometheus.argustradeops.svc:9090",
    scrapeIntervalSec: "30",
  },
  grafana: { baseUrl: "http://grafana.argustradeops.svc:3000" },
  elasticsearch: {
    baseUrl: "https://es.argustradeops.svc:9200",
    indexPrefix: "argustradeops",
  },
  logstash: { beatsPort: "5044" },
  alertmanager: {
    baseUrl: "http://alertmanager.argustradeops.svc:9093",
    webhookPath: "/api/v1/alerts",
  },
  vault: { address: "https://vault.argustradeops.svc:8200" },
  ollama: {
    baseUrl: "http://ollama.argustradeops.svc:11434",
    model: "llama3.1",
  },
  slack: { webhookUrl: "" },
  smtp: { host: "", port: "587", from: "alerts@example.com" },
  postgres: {
    notice: "Connection string is injected via Kubernetes secret / Vault.",
  },
};

export function loadIntegrations(): IntegrationSettings {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY_INTEGRATIONS) ??
      localStorage.getItem(STORAGE_KEY_INTEGRATIONS_LEGACY);
    if (!raw) return structuredClone(DEFAULT_INTEGRATIONS);
    const parsed = JSON.parse(raw) as Partial<IntegrationSettings>;
    return mergeDeep(DEFAULT_INTEGRATIONS, parsed);
  } catch {
    return structuredClone(DEFAULT_INTEGRATIONS);
  }
}

export function saveIntegrations(next: IntegrationSettings): void {
  localStorage.setItem(STORAGE_KEY_INTEGRATIONS, JSON.stringify(next));
}

function mergeDeep<T extends object>(base: T, patch: Partial<T>): T {
  const out = structuredClone(base);
  for (const k of Object.keys(patch) as (keyof T)[]) {
    const pv = patch[k];
    const bv = out[k];
    if (
      pv &&
      typeof pv === "object" &&
      !Array.isArray(pv) &&
      bv &&
      typeof bv === "object"
    ) {
      (out as Record<string, unknown>)[k as string] = mergeDeep(
        bv as object,
        pv as object,
      );
    } else if (pv !== undefined) {
      (out as Record<string, unknown>)[k as string] = pv;
    }
  }
  return out;
}
