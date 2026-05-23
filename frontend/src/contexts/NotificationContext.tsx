import { useState, type ReactNode, useCallback, useEffect } from "react";
import type { AlertLevel, AppNotification } from "@/types";
import { NotificationContext } from "./NotificationContextInternal";

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "initial-1",
      title: "ArgusTradeOps Initialized",
      message: "Welcome to the operational dashboard. Live telemetry is now active.",
      level: "info",
      timestamp: new Date(),
      read: false
    }
  ]);

  const addNotification = useCallback((title: string, message: string, level: AlertLevel = "info") => {
    const newNotification: AppNotification = {
      id: crypto.randomUUID(),
      title,
      message,
      level,
      timestamp: new Date(),
      read: false,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter(n => n.id !== id));
  }, []);

  // Simulate real-time alerts
  useEffect(() => {
    const timer = setInterval(() => {
      if (Math.random() > 0.5) {
        const msgs = [
          { title: "Latency Spike Detected", msg: "NSE Gateway is experiencing higher than normal latency (>140ms).", level: "warn" as const },
          { title: "Circuit Breaker Tripped", msg: "Order Router has tripped to HALF-OPEN state due to timeout spikes.", level: "critical" as const },
          { title: "Deployment Complete", msg: "Order routing service v2.4.1 has been deployed successfully.", level: "info" as const },
          { title: "CPU Exhaustion Alert", msg: "API Gateway node 03 CPU usage is at 94%. Autoscaling initiated.", level: "critical" as const },
          { title: "Queue Backup", msg: "RMS matching queue is processing slower than ingress rate.", level: "warn" as const }
        ];
        const r = msgs[Math.floor(Math.random() * msgs.length)];
        addNotification(r.title, r.msg, r.level);
      }
    }, 15000); // 15 seconds, 50% chance
    return () => clearInterval(timer);
  }, [addNotification]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, removeNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}
