import { useContext } from "react";
import { NotificationContext } from "@/contexts/NotificationContextInternal";

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
