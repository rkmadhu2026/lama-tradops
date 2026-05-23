/** Named UI skins — distinct palettes, not generic gray SaaS. */
export const THEME_IDS = [
  "pulse",
  "aurora",
  "midnight",
  "executive",
  "linkedeye",
  "neoncyber",
  "argus",
  "obsidian",
  "fortipam",
] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const THEME_META: Record<
  ThemeId,
  { label: string; description: string; swatch: string[] }
> = {
  pulse: {
    label: "Pulse",
    description: "Indigo depths + coral signals — trading-floor energy",
    swatch: ["#6366f1", "#f97316", "#22d3ee"],
  },
  aurora: {
    label: "Aurora",
    description: "Emerald × violet mesh — northern-lights clarity",
    swatch: ["#14b8a6", "#8b5cf6", "#fbbf24"],
  },
  midnight: {
    label: "Midnight Ops",
    description: "SOC-grade dark + cyan / telemetry glow",
    swatch: ["#06b6d4", "#e879f9", "#a3e635"],
  },
  executive: {
    label: "Executive",
    description: "Premium dark cockpit — hardware & service posturing",
    swatch: ["#10b981", "#3b82f6", "#8b5cf6"],
  },
  linkedeye: {
    label: "LinkedEye APM",
    description:
      "High-clarity professional light mode — minimalist APM aesthetic",
    swatch: ["#2dd4bf", "#3b82f6", "#1e293b"],
  },
  neoncyber: {
    label: "Neon Cyber",
    description: "High-contrast synthwave trading interface",
    swatch: ["#f0abfc", "#0ea5e9", "#14b8a6"],
  },
  argus: {
    label: "Argus Clean",
    description: "Clean corporate aesthetic based on the core Argus design system",
    swatch: ["#1a6ef7", "#7c3aed", "#0c1a3a"],
  },
  obsidian: {
    label: "Obsidian",
    description: "Ultra-premium dark mode with heavy glassmorphism and ambient glows",
    swatch: ["#3b82f6", "#8b5cf6", "#020617"],
  },
  fortipam: {
    label: "FortiPAM Legacy",
    description: "High-density enterprise legacy layout",
    swatch: ["#354a5f", "#1e88e5", "#ffffff"],
  },
};

export const STORAGE_KEY_THEME = "argustradeops-ui-theme";
/** Previous product key — read fallback only */
export const STORAGE_KEY_THEME_LEGACY = "linkedeye-ui-theme";
