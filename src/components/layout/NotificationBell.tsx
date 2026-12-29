"use client";

import { Bell } from "lucide-react";
import { useNotificationsStore } from "@/store/notificationsStore";

export function NotificationBell() {
  const { notifications, openPanel } = useNotificationsStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <button
      onClick={openPanel}
      className="text-sidebar-text hover:text-white hover:bg-white/[0.05] transition-colors duration-200 p-2 rounded-lg relative"
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full -[0_0_12px_rgba(16,185,129,0.5)]" />
      )}
    </button>
  );
}
