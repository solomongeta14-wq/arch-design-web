"use client";

import React, { useState } from "react";
import { Archive, RotateCcw, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

export default function DocumentArchivePage() {
  const { currentUser, drawings, versions, toggleArchiveDrawing } = useArchFlow();
  const [search, setSearch] = useState("");
  const canRestore = currentUser ? PERMISSIONS.canArchiveOrRestore(currentUser.role) : false;

  const archivedDrawings = drawings.filter((d) => {
    if (!d.archived) return false;
    const q = search.toLowerCase();
    return (
      !q ||
      d.projectId.toLowerCase().includes(q) ||
      d.drawingNumber.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell>
      <PageHeader
        title="Controlled Document Archive"
        description="Retained approved drawings, signed deliverables, and historical records."
      />

      <Card className="mb-6">
        <CardContent className="pt-4 pb-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search archive by project ID, drawing number, or title..."
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {archivedDrawings.length === 0 ? (
        <EmptyState
          icon={<Archive className="h-6 w-6" />}
          title="No archived documents match your search"
          description="Approved and completed drawing packages archived by Document Control appear here."
        />
      ) : (
        <div className="space-y-3">
          {archivedDrawings.map((d) => {
            const cur = versions.find((v) => v.id === d.currentVersionId);
            return (
              <Card key={d.id}>
                <CardContent className="pt-4 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#17365D]">
                        {d.projectId} • {d.drawingNumber}
                      </span>
                      <StatusBadge status="archived" />
                      {cur && <StatusBadge status={cur.status} />}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#172033]">{d.title}</div>
                    {cur && (
                      <div className="text-xs text-[#5A677D]">
                        Final Version: {cur.versionNumber} • Archived {formatDate(cur.uploadedAt)} • Retention: 10 Years
                      </div>
                    )}
                  </div>
                  {canRestore && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleArchiveDrawing(d.id, false)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore to Library
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
