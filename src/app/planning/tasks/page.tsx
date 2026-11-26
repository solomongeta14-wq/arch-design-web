"use client";

import React, { useState } from "react";
import { Calendar, Kanban, List, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { ProjectTask, TaskStatus } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: "to_do", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "under_review", label: "Under Review" },
  { key: "blocked", label: "Blocked" },
  { key: "completed", label: "Completed" },
];

export default function TaskManagementPage() {
  const { projects, users, tasks, createTask, updateTaskStatus } = useArchFlow();
  const [view, setView] = useState<"kanban" | "list" | "calendar">("kanban");
  const [open, setOpen] = useState(false);

  const [projectId, setProjectId] = useState(projects[0]?.id ?? "PRJ-2026-001");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState(users[3]?.id ?? "USR-004");
  const [priority, setPriority] = useState<ProjectTask["priority"]>("medium");
  const [dueDate, setDueDate] = useState("2026-12-15");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const assignee = users.find((u) => u.id === assigneeId);
    createTask({
      projectId,
      title,
      description,
      assigneeId,
      assigneeName: assignee?.name ?? "Staff Member",
      status: "to_do",
      priority,
      dueDate,
      subtasksTotal: 1,
      subtasksDone: 0,
    });
    setTitle("");
    setDescription("");
    setOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        title="Task Management"
        description="Track design and review work items across Kanban, List, and Calendar views."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex rounded-[10px] border border-[#E2E8F0] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView("kanban")}
                className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-xs font-medium ${
                  view === "kanban" ? "bg-[#17365D] text-white" : "text-slate-600"
                }`}
              >
                <Kanban className="h-3.5 w-3.5" /> Kanban
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-xs font-medium ${
                  view === "list" ? "bg-[#17365D] text-white" : "text-slate-600"
                }`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setView("calendar")}
                className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-xs font-medium ${
                  view === "calendar" ? "bg-[#17365D] text-white" : "text-slate-600"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" /> Calendar
              </button>
            </div>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New Task
            </Button>
          </div>
        }
      />

      {view === "kanban" && (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="rounded-[12px] border border-[#E2E8F0] bg-white p-3">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#17365D]">
                    {col.label}
                  </span>
                  <span className="rounded-full bg-[#F5F7FA] px-2 py-0.5 text-xs font-semibold text-[#476B91]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.map((t) => (
                    <div key={t.id} className="rounded-[10px] border border-[#E2E8F0] bg-[#F5F7FA] p-3 text-xs">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] text-[#476B91]">{t.projectId}</span>
                        <StatusBadge status={t.priority} />
                      </div>
                      <div className="mt-1.5 font-semibold text-[#172033]">{t.title}</div>
                      <div className="mt-1 text-[11px] text-[#5A677D]">
                        {t.assigneeName} • Due {formatDate(t.dueDate)}
                      </div>
                      <Select
                        value={t.status}
                        onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                        className="mt-2 h-7 text-[11px]"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "list" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA] text-xs font-semibold uppercase text-[#5A677D]">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium">{t.title}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#476B91]">{t.projectId}</td>
                    <td className="px-4 py-3 text-[#5A677D]">{t.assigneeName}</td>
                    <td className="px-4 py-3 text-[#5A677D]">{formatDate(t.dueDate)}</td>
                    <td className="px-4 py-3"><StatusBadge status={t.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {view === "calendar" && (
        <Card>
          <CardHeader><CardTitle>Upcoming Task Deadlines</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {[...tasks]
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
              .map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#172033]">{formatDate(t.dueDate)} — {t.title}</div>
                    <div className="text-xs text-[#5A677D]">{t.projectId} • {t.assigneeName}</div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="Create Work Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel required>Project</FieldLabel>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel required>Task Title</FieldLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Assignee</FieldLabel>
              <Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel>Priority</FieldLabel>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectTask["priority"])}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel>Due Date</FieldLabel>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
