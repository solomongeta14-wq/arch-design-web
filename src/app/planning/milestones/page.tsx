"use client";

import React, { useState } from "react";
import { CalendarRange, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Milestone } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

export default function MilestonesPage() {
  const { projects, users, milestones, createMilestone, updateMilestoneStatus } = useArchFlow();
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "PRJ-2026-001");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [ownerId, setOwnerId] = useState(users[2]?.id ?? "USR-003");
  const [plannedStart, setPlannedStart] = useState("2026-12-01");
  const [plannedEnd, setPlannedEnd] = useState("2027-01-15");

  const projMilestones = milestones.filter((m) => m.projectId === projectId);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const owner = users.find((u) => u.id === ownerId);
    createMilestone({
      projectId,
      title,
      ownerId,
      ownerName: owner?.name ?? "Project Manager",
      plannedStart,
      plannedEnd,
      status: "not_started",
    });
    setTitle("");
    setOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        title="Milestones & Gantt Timeline"
        description="Plan and track major project stages with planned vs. actual dates and dependencies."
        actions={
          <div className="flex items-center gap-2">
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-56">
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
              ))}
            </Select>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Add Milestone
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-[#17365D]" />
            Stage Timeline
          </CardTitle>
          <CardDescription>Click a status selector to update milestone progress.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {projMilestones.map((m, idx) => {
            const widthPct = m.status === "completed" ? 100 : m.status === "in_progress" ? 60 : 20;
            const barColor =
              m.status === "completed"
                ? "bg-[#15803D]"
                : m.status === "overdue"
                ? "bg-[#DC2626]"
                : m.status === "in_progress"
                ? "bg-[#17365D]"
                : "bg-slate-300";
            return (
              <div key={m.id} className="rounded-[10px] border border-[#E2E8F0] p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#172033]">
                      {idx + 1}. {m.title}
                    </div>
                    <div className="text-xs text-[#5A677D]">
                      Owner: {m.ownerName} • Planned: {formatDate(m.plannedStart)} → {formatDate(m.plannedEnd)}
                      {m.actualEnd && ` • Actual: ${formatDate(m.actualEnd)}`}
                    </div>
                    {m.dependencyTitle && (
                      <div className="text-[11px] text-[#476B91] mt-0.5">Depends on: {m.dependencyTitle}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={m.status} />
                    <Select
                      value={m.status}
                      onChange={(e) => updateMilestoneStatus(m.id, e.target.value as Milestone["status"])}
                      className="h-8 w-36 text-xs"
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="overdue">Overdue</option>
                    </Select>
                  </div>
                </div>
                <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${widthPct}%` }} />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Create Project Milestone">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel required>Milestone Title</FieldLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Permit Submission" required />
          </div>
          <div>
            <FieldLabel required>Owner</FieldLabel>
            <Select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Planned Start</FieldLabel>
              <Input type="date" value={plannedStart} onChange={(e) => setPlannedStart(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Planned End</FieldLabel>
              <Input type="date" value={plannedEnd} onChange={(e) => setPlannedEnd(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Milestone</Button>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
