"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { formatDate, formatDateTime } from "@/lib/utils";

const TABS = [
  "overview",
  "information",
  "team",
  "drawings",
  "documents",
  "reviews",
  "revisions",
  "milestones",
  "activity",
] as const;

type TabKey = (typeof TABS)[number];

export default function ProjectWorkspacePage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const {
    projects,
    assignments,
    users,
    drawings,
    versions,
    submissions,
    milestones,
    tasks,
    auditEvents,
    getProjectProgress,
  } = useArchFlow();

  const [tab, setTab] = useState<TabKey>("overview");
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <AppShell>
        <EmptyState
          title="Project Not Found"
          description={`No project with ID ${projectId} was found in your workspace.`}
          action={<Link href="/projects"><Button>Back to All Projects</Button></Link>}
        />
      </AppShell>
    );
  }

  const progress = getProjectProgress(project.id);
  const projAssignments = assignments.filter((a) => a.projectId === project.id);
  const projDrawings = drawings.filter((d) => d.projectId === project.id);
  const projVersions = versions.filter((v) => projDrawings.some((d) => d.id === v.drawingId));
  const projSubmissions = submissions.filter((s) => s.projectId === project.id);
  const projMilestones = milestones.filter((m) => m.projectId === project.id);
  const projTasks = tasks.filter((t) => t.projectId === project.id);
  const projAudit = auditEvents.filter((a) => a.projectId === project.id);

  return (
    <AppShell>
      <PageHeader
        title={`${project.id} — ${project.name}`}
        description={`Client: ${project.clientName} • Manager: ${project.managerName} • Target: ${formatDate(project.targetDate)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={project.status} />
            <Link href="/drawings">
              <Button size="sm">Open Drawing Library</Button>
            </Link>
          </div>
        }
      />

      {/* Tabs */}
      <div className="mb-6 flex gap-1.5 overflow-x-auto border-b border-[#E2E8F0] pb-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
              tab === t ? "bg-[#17365D] text-white" : "text-[#5A677D] hover:bg-slate-200/70"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Project Summary & Calculated Progress</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[#5A677D]">{project.description}</p>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>Overall Completion (Tasks + Milestones)</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-[#17365D]" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="text-xs text-[#5A677D]">Team Members</div>
                  <div className="text-lg font-bold">{projAssignments.length}</div>
                </div>
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="text-xs text-[#5A677D]">Drawings</div>
                  <div className="text-lg font-bold">{projDrawings.length}</div>
                </div>
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="text-xs text-[#5A677D]">Submissions</div>
                  <div className="text-lg font-bold">{projSubmissions.length}</div>
                </div>
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="text-xs text-[#5A677D]">Tasks</div>
                  <div className="text-lg font-bold">{projTasks.length}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Key Metadata</CardTitle></CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div><span className="text-[#5A677D]">Category:</span> {project.category}</div>
              <div><span className="text-[#5A677D]">Location:</span> {project.siteLocation}</div>
              <div><span className="text-[#5A677D]">Start Date:</span> {formatDate(project.startDate)}</div>
              <div><span className="text-[#5A677D]">Target Date:</span> {formatDate(project.targetDate)}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "information" && (
        <Card>
          <CardHeader><CardTitle>Project Specification & Governance</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><strong>Project ID:</strong> {project.id}</p>
            <p><strong>Client Organization:</strong> {project.clientName}</p>
            <p><strong>Project Manager:</strong> {project.managerName}</p>
            <p><strong>Description:</strong> {project.description}</p>
          </CardContent>
        </Card>
      )}

      {tab === "team" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Assigned Project Team</CardTitle>
              <Link href="/projects/assignments"><Button size="sm" variant="outline">Manage Assignments</Button></Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {projAssignments.map((a) => {
              const u = users.find((x) => x.id === a.userId);
              return (
                <div key={a.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                  <div>
                    <div className="font-semibold text-[#172033]">{u?.name ?? a.userId}</div>
                    <div className="text-xs text-[#5A677D]">{a.roleLabel} • {a.discipline}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#476B91]">{a.allocationPercent}% allocation</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {(tab === "drawings" || tab === "documents") && (
        <Card>
          <CardHeader><CardTitle>Project Drawings & Documents</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {projDrawings.map((d) => {
              const cur = versions.find((v) => v.id === d.currentVersionId);
              return (
                <div key={d.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#476B91]">{d.drawingNumber} • {d.discipline}</div>
                    <div className="font-semibold text-[#172033]">{d.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {cur && <StatusBadge status={cur.status} />}
                    <Link href={`/drawings/viewer?drawingId=${d.id}`}><Button size="sm" variant="outline">Inspect</Button></Link>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {tab === "reviews" && (
        <Card>
          <CardHeader><CardTitle>Design Submissions & Reviews</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {projSubmissions.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                <div>
                  <div className="font-mono text-xs font-semibold text-[#476B91]">{s.referenceCode} • {s.versionNumber}</div>
                  <div className="font-medium text-[#172033]">{s.description}</div>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "revisions" && (
        <Card>
          <CardHeader><CardTitle>Immutable Version History</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {projVersions.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                <div>
                  <div className="font-semibold">{v.versionNumber} — {v.fileName}</div>
                  <div className="text-xs text-[#5A677D]">{v.revisionNotes} • {v.uploadedByName}</div>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "milestones" && (
        <Card>
          <CardHeader><CardTitle>Project Milestones</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {projMilestones.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                <div>
                  <div className="font-semibold text-[#172033]">{m.title}</div>
                  <div className="text-xs text-[#5A677D]">Owner: {m.ownerName} • {formatDate(m.plannedStart)} → {formatDate(m.plannedEnd)}</div>
                </div>
                <StatusBadge status={m.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "activity" && (
        <Card>
          <CardHeader><CardTitle>Project Audit Activity</CardTitle></CardHeader>
          <CardContent className="space-y-2.5">
            {projAudit.map((a) => (
              <div key={a.id} className="rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
                <div className="flex justify-between text-xs text-[#5A677D]">
                  <span className="font-semibold text-[#17365D]">{a.action}</span>
                  <span>{formatDateTime(a.timestamp)}</span>
                </div>
                <div className="mt-1 text-[#172033]">{a.summary}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
