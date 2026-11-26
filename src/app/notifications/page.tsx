"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useArchFlow();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [emailEnabled, setEmailEnabled] = useState(true);

  const visible = notifications.filter((n) => (filter === "unread" ? !n.read : true));

  return (
    <AppShell>
      <PageHeader
        title="Notification Center"
        description="Stay informed on assignments, drawing uploads, review findings, decisions, and signature requests."
        actions={
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Activity Alerts</CardTitle>
              <div className="flex gap-1.5">
                <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
                  All
                </Button>
                <Button size="sm" variant={filter === "unread" ? "default" : "outline"} onClick={() => setFilter("unread")}>
                  Unread
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {visible.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-6 w-6" />}
                title="All caught up"
                description="No unread notifications at this time."
              />
            ) : (
              visible.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-[10px] border p-3.5 ${
                    n.read ? "border-[#E2E8F0] bg-white" : "border-[#17365D]/40 bg-[#17365D]/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#172033]">{n.title}</div>
                      <p className="mt-1 text-xs text-[#5A677D]">{n.message}</p>
                      <div className="mt-1.5 text-[11px] text-[#5A677D]">{formatDateTime(n.createdAt)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={n.link}>
                        <Button size="sm" variant="outline" onClick={() => markNotificationRead(n.id)}>
                          Open
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <label className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3">
              <span>In-App Real-Time Alerts</span>
              <input type="checkbox" checked readOnly className="h-4 w-4 accent-[#17365D]" />
            </label>
            <label className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3">
              <span>Email Digest Notifications</span>
              <input
                type="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#17365D]"
              />
            </label>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
