import clsx from "clsx";
import { Check, Palette } from "lucide-react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { THEME_IDS, THEME_META } from "@/theme/themes";

export function ThemePicker({ compact = false }: { compact?: boolean }) {
  const { themeId, setThemeId } = useAppTheme();

  return (
    <div
      className={clsx(
        "rounded-xl border p-3",
        compact
          ? "border-white/10 bg-white/5"
          : "border-[var(--le-border)] bg-[var(--le-card-solid)]/80",
      )}
      style={{
        boxShadow: compact
          ? "0 0 0 1px rgba(255,255,255,0.06) inset"
          : undefined,
      }}
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--le-sidebar-muted)]">
        <Palette
          className="size-3.5"
          style={{ color: "var(--le-accent-2)" }}
          aria-hidden
        />
        <span>UI theme</span>
      </div>
      <div className="flex flex-col gap-2">
        {THEME_IDS.map((id) => {
          const meta = THEME_META[id];
          const active = themeId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setThemeId(id)}
              className={clsx(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-all",
                active
                  ? "ring-2 ring-[var(--le-nav-active-border)]/80"
                  : "hover:bg-white/5",
                compact
                  ? "text-white/90"
                  : "text-[var(--le-text)] hover:bg-black/5",
              )}
              style={
                active
                  ? {
                      background: compact
                        ? "linear-gradient(90deg, rgba(255,255,255,0.12), transparent)"
                        : "color-mix(in srgb, var(--le-primary) 12%, transparent)",
                    }
                  : undefined
              }
            >
              <span className="flex gap-0.5">
                {meta.swatch.map((c) => (
                  <span
                    key={c}
                    className="size-3 rounded-full ring-1 ring-white/20"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">
                  {meta.label}
                </span>
                {!compact && (
                  <span className="mt-0.5 block text-[10px] leading-snug text-[var(--le-muted)]">
                    {meta.description}
                  </span>
                )}
              </span>
              {active ? (
                <Check
                  className="size-4 shrink-0 text-[var(--le-primary)]"
                  aria-hidden
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThemeStrip() {
  const { themeId, setThemeId } = useAppTheme();
  return (
    <div className="flex flex-wrap gap-1.5">
      {THEME_IDS.map((id) => {
        const meta = THEME_META[id];
        return (
          <button
            key={id}
            type="button"
            title={meta.label}
            onClick={() => setThemeId(id)}
            className={clsx(
              "flex h-8 items-center gap-1 rounded-lg px-1.5 ring-2 transition-transform hover:scale-105",
              themeId === id ? "ring-[var(--le-primary)]" : "ring-transparent",
            )}
          >
            {meta.swatch.map((c) => (
              <span
                key={c}
                className="size-4 rounded-md"
                style={{ backgroundColor: c }}
              />
            ))}
          </button>
        );
      })}
    </div>
  );
}
