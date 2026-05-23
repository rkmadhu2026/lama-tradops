import { AnimatePresence, motion } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";
import type { AlertLevel } from "@/types";
import { Info, AlertTriangle, ShieldAlert, X } from "lucide-react";

export function ToastContainer() {
  const { notifications, markAsRead } = useNotifications();
  const toasts = notifications.filter(n => !n.read).slice(0, 3);

  const ICONS: Record<AlertLevel, React.ReactNode> = {
    info: <Info className="size-5 text-blue-500" />,
    warn: <AlertTriangle className="size-5 text-amber-500" />,
    critical: <ShieldAlert className="size-5 text-red-500" />
  };

  const BORDERS: Record<AlertLevel, string> = {
    info: "border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]",
    warn: "border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.15)]",
    critical: "border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none w-80 sm:w-96">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
            className={`pointer-events-auto relative flex items-start gap-4 p-4 rounded-2xl border backdrop-blur-2xl bg-[var(--le-card)] text-[var(--le-text)] ${BORDERS[t.level]}`}
          >
            <div className="shrink-0 bg-[var(--le-card-solid)] border border-[var(--le-border)] p-2 rounded-xl shadow-sm">
              {ICONS[t.level]}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <h4 className="text-sm font-bold truncate pr-6 tracking-tight">{t.title}</h4>
              <p className="text-[11px] font-medium text-[var(--le-muted)] mt-1 leading-relaxed">{t.message}</p>
            </div>
            <button
              onClick={() => { markAsRead(t.id); }}
              className="absolute right-3 top-3 p-1.5 rounded-lg hover:bg-[var(--le-border)] text-[var(--le-muted)] transition-colors"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
