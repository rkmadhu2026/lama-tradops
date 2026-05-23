import { useState, useRef, useEffect } from "react";
import { Bell, Check, Trash2, ShieldAlert, AlertTriangle, Info } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import type { AlertLevel } from "@/types";
import { AnimatePresence, motion } from "framer-motion";

export function NotificationCenter() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const ICONS: Record<AlertLevel, React.ReactNode> = {
    info: <Info className="size-4 text-blue-500" />,
    warn: <AlertTriangle className="size-4 text-amber-500" />,
    critical: <ShieldAlert className="size-4 text-red-500" />
  };

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center p-2 rounded-xl border transition-colors bg-[var(--le-card-solid)] border-[var(--le-border)] hover:bg-[var(--le-border-strong)] shadow-[var(--le-glass-shadow)]"
        title="Notifications"
      >
        <Bell className="size-5 text-[var(--le-text)]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl border border-[var(--le-border-strong)] bg-[var(--le-card-solid)] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--le-border)] bg-[var(--le-card)] px-4 py-3 backdrop-blur-md">
              <h3 className="font-bold text-[var(--le-text)] tracking-tight">Notification Center</h3>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs font-bold text-[var(--le-primary)] hover:brightness-110 transition-all">
                  Mark all as read
                </button>
              )}
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-sm font-medium text-[var(--le-muted)]">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[var(--le-border)] flex items-center justify-center mb-3">
                    <Bell className="size-5 text-[var(--le-muted)] opacity-50" />
                  </div>
                  No notifications yet
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`group relative flex gap-3 rounded-xl p-3 transition-colors cursor-pointer ${n.read ? 'opacity-60 hover:bg-[var(--le-border)]' : 'bg-[var(--le-primary)]/10 hover:bg-[var(--le-primary)]/20'}`}
                    onClick={() => !n.read && markAsRead(n.id)}
                  >
                    <div className="mt-0.5 shrink-0 bg-[var(--le-card-solid)] border border-[var(--le-border)] p-1.5 rounded-lg shadow-sm">
                      {ICONS[n.level]}
                    </div>
                    <div className="flex-1 min-w-0 pr-6">
                      <p className="text-sm font-bold text-[var(--le-text)] truncate">{n.title}</p>
                      <p className="text-[11px] text-[var(--le-text)] opacity-80 mt-1 leading-relaxed line-clamp-2">{n.message}</p>
                      <p className="text-[9px] font-black text-[var(--le-muted)] uppercase tracking-wider mt-2">
                        {n.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100 flex flex-col gap-1">
                      {!n.read && (
                        <button onClick={(e) => { e.stopPropagation(); markAsRead(n.id); }} className="p-1.5 rounded-lg bg-[var(--le-card-solid)] hover:bg-[var(--le-primary)]/10 text-[var(--le-primary)] shadow-sm border border-[var(--le-border)] transition-colors" title="Mark Read">
                          <Check className="size-3" />
                        </button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); removeNotification(n.id); }} className="p-1.5 rounded-lg bg-[var(--le-card-solid)] hover:bg-red-500/10 text-red-500 shadow-sm border border-[var(--le-border)] transition-colors" title="Delete">
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
