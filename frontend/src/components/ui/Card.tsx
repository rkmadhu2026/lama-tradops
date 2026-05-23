import clsx from "clsx";
import type { ReactNode } from "react";

export function Card({
  title,
  children,
  className,
  actions,
  variant = "glass",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
  variant?: "glass" | "solid";
}) {
  return (
    <section
      className={clsx(
        "group relative rounded-[2rem] border p-7 transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-2xl",
        variant === "glass" &&
          "backdrop-blur-3xl supports-[backdrop-filter]:bg-[var(--le-card)] bg-[var(--le-card-solid)]/95",
        variant === "solid" && "bg-[var(--le-card-solid)]",
        className,
      )}
      style={{
        borderColor: "var(--le-border)",
        boxShadow: "var(--le-glass-shadow)",
      }}
    >
      {/* Subtle hover glow effect */}
      <div className="absolute inset-0 -z-10 rounded-[2rem] bg-gradient-to-b from-[var(--le-primary)]/0 to-[var(--le-primary)]/0 opacity-0 transition-opacity duration-500 group-hover:from-[var(--le-primary)]/5 group-hover:opacity-100" />
      {(title || actions) && (
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          {title ? (
            <h2 className="bg-gradient-to-br from-[var(--le-text)] to-[var(--le-muted)] bg-clip-text text-lg font-black tracking-tight text-transparent uppercase tracking-[0.1em]">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {actions}
        </header>
      )}
      <div className="relative">
        {children}
      </div>
    </section>
  );
}
