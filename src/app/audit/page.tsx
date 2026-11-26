"use client";

import React, { useMemo, useState } from "react";
import { Download, Lock, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function AuditTrailPage() {
  const { auditEvents } = useArchFlow();
  const [search, setSearch] = useState("");
  const [targetType, setTargetType] = useState("all");

  const filtered = useMemo(() => {
    return auditEvents.filter((ev) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        ev.actorName.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        (ev.projectId?.toLowerCase().includes(q) ?? false);
      const matchesType = targetType === "all" || ev.targetType === targetType;
      return matchesSearch && matchesType;
    });
  }, [auditEvents, search, targetType]);

  const exportCsv = () => {
    const rows = [
      "Timestamp,Actor,Role,Action,Target Type,Target ID,Summary",
      ...filtered.map(
        (e) =>
          `${e.timestamp},"${e.actorName}",${e.actorRole},${e.action},${e.targetType},${e.targetId},"${e.summary}"`
      ),
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "archflow-audit-trail.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <PageHeader
        title="Audit Trail & Activity History"
        description="Tamper-resistant, append-only log of critical system, drawing, review, and approval events."
        actions={
          <Button size="sm" variant="outline" onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export Audit Log
          </Button>
        }
      />

      <div className="mb-4 flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs text-[#476B91]">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>Audit records are immutable and cannot be edited or deleted by ordinary users.</span>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-4 pb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by actor, action, project ID, or description..."
              className="pl-9"
            />
          </div>
          <Select value={targetType} onChange={(e) => setTargetType(e.target.value)} className="sm:w-48">
            <option value="all">All Event Types</option>
            <option value="organization">Organization</option>
            <option value="project">Project</option>
            <option value="version">Drawing Version</option>
            <option value="submission">Submission</option>
            <option value="decision">Approval Decision</option>
            <option value="signature">Signature</option>
            <option value="archive">Archive</option>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA] font-semibold uppercase text-[#5A677D]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Before → After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F5F7FA]/50">
                  <td className="px-4 py-3 whitespace-nowrap text-[#5A677D]">{formatDateTime(ev.timestamp)}</td>
                  <td className="px-4 py-3 font-medium text-[#172033]">{ev.actorName}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#17365D]">{ev.action}</td>
                  <td className="px-4 py-3 text-[#172033]">{ev.summary}</td>
                  <td className="px-4 py-3 font-mono text-[#5A677D]">
                    {ev.beforeValue || ev.afterValue ? `${ev.beforeValue ?? "—"} → ${ev.afterValue ?? "—"}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
