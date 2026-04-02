"use client";

import { useState } from "react";
import { Bell, Search, User, CheckCircle2, ClipboardCheck, AlertTriangle, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

const ClerkUserButton = dynamic(
  () => import("@clerk/nextjs").then((mod) => {
    const UserButton = mod.UserButton;
    return function ClerkBtn() {
      return (
        <UserButton
          appearance={{
            elements: {
              avatarBox: "h-8 w-8",
            },
          }}
        />
      );
    };
  }),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1A3358]">
        <User className="h-4 w-4 text-white" />
      </div>
    ),
  }
);

interface Notification {
  id: string;
  icon: "audit" | "action" | "warning";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    icon: "audit",
    title: "Welcome to PROMISE | PROSPER",
    message: "Start your first audit to assess your social value maturity.",
    time: "Just now",
    read: false,
  },
  {
    id: "2",
    icon: "action",
    title: "Framework Updated",
    message: "TOMS and PPN 002 mappings are aligned to the latest guidance.",
    time: "Today",
    read: false,
  },
];

const iconMap = {
  audit: ClipboardCheck,
  action: CheckCircle2,
  warning: AlertTriangle,
};

const iconColorMap = {
  audit: "text-[#1A3358] bg-[#1A3358]/10",
  action: "text-green-600 bg-green-100",
  warning: "text-amber-600 bg-amber-100",
};

export function DashboardHeader() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search audits..."
            className="w-64 pl-9"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setOpen(!open)}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8A020] text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Button>

          {open && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-border bg-background shadow-xl">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <h3 className="text-sm font-semibold">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-[#E8A020] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <Bell className="mx-auto h-6 w-6 text-muted-foreground/40" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        No notifications
                      </p>
                    </div>
                  ) : (
                    notifications.map((n) => {
                      const Icon = iconMap[n.icon];
                      return (
                        <div
                          key={n.id}
                          className={`flex gap-3 border-b px-4 py-3 last:border-0 ${
                            n.read ? "opacity-60" : "bg-muted/30"
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconColorMap[n.icon]}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium leading-tight">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground leading-snug">
                              {n.message}
                            </p>
                            <p className="mt-1 text-[10px] text-muted-foreground/60">
                              {n.time}
                            </p>
                          </div>
                          <button
                            onClick={() => dismiss(n.id)}
                            className="mt-0.5 shrink-0 text-muted-foreground/40 hover:text-muted-foreground"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        <ClerkUserButton />
      </div>
    </header>
  );
}
