"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { DesignSubmission } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ErrorBanner, PageHeader } from "@/components/ui/states";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function DesignSubmissionsPage() {
  const { currentUser, projects, drawings, versions, submissions, createSubmission } = useArchFlow();
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "PRJ-2026-001");
  const projDrawings = drawings.filter((d) => d.projectId === projectId && !d.archived);
  const [drawingId, setDrawingId] = useState(projDrawings[0]?.id ?? "");
  const drawingVersions = versions.filter((v) => v.drawingId === (drawingId || projDrawings[0]?.id));
  const [versionId, setVersionId] = useState(drawingVersions[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-10");
  const [priority, setPriority] = useState<DesignSubmission["priority"]>("normal");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canSubmit = currentUser ? PERMISSIONS.canSubmitForReview(currentUser.role) : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const dId = drawingId || projDrawings[0]?.id;
    const vId = versionId || drawingVersions[0]?.id;
    if (!dId || !vId || !description.trim()) {
      setError("Drawing, exact version, and submission description are required.");
      return;
    }
    const res = createSubmission({
      projectId,
      drawingId: dId,
      versionId: vId,
      description,
      dueDate,
      priority,
    });
    if (!res.ok) {
      setError(res.error ?? "Submission failed.");
      return;
    }
    setDescription("");
    setSuccess("Formal submission created and routed to the technical review queue.");
  };

  return (
    <AppShell>
      <PageHeader
        title="Design Submissions"
        description="Create formal, traceable submissions bound to an exact immutable drawing version."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {canSubmit && (
          <Card>
            <CardHeader>
              <CardTitle>New Formal Submission</CardTitle>
              <CardDescription>Verify drawing & exact version before submitting.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <ErrorBanner message={error} />}
                {success && (
                  <div className="rounded-[10px] border border-green-200 bg-green-50 p-3 text-xs text-[#15803D]">
                    {success}
                  </div>
                )}
                <div>
                  <FieldLabel required>Project</FieldLabel>
                  <Select
                    value={projectId}
                    onChange={(e) => {
                      setProjectId(e.target.value);
                      setDrawingId("");
                      setVersionId("");
                    }}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel required>Drawing</FieldLabel>
                  <Select
                    value={drawingId || projDrawings[0]?.id || ""}
                    onChange={(e) => {
                      setDrawingId(e.target.value);
                      setVersionId("");
                    }}
                  >
                    {projDrawings.map((d) => (
                      <option key={d.id} value={d.id}>{d.drawingNumber} — {d.title}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel required>Exact Version</FieldLabel>
                  <Select
                    value={versionId || drawingVersions[0]?.id || ""}
                    onChange={(e) => setVersionId(e.target.value)}
                  >
                    {drawingVersions.map((v) => (
                      <option key={v.id} value={v.id}>{v.versionNumber} ({v.fileName})</option>
                    ))}
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel>Review Due Date</FieldLabel>
                    <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Priority</FieldLabel>
                    <Select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as DesignSubmission["priority"])}
                    >
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <FieldLabel required>Submission Notes</FieldLabel>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Summarize scope ready for technical review..."
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  <Send className="h-4 w-4" /> Submit for Review
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card className={canSubmit ? "lg:col-span-2" : "lg:col-span-3"}>
          <CardHeader>
            <CardTitle>Submission History</CardTitle>
            <CardDescription>Each submission locks in the exact version reference.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {submissions.map((s) => {
              const d = drawings.find((x) => x.id === s.drawingId);
              return (
                <div key={s.id} className="rounded-[10px] border border-[#E2E8F0] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#17365D]">{s.referenceCode}</span>
                      <span className="text-xs font-semibold text-[#476B91]">
                        {d?.drawingNumber} ({s.versionNumber})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={s.priority} />
                      <StatusBadge status={s.status} />
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm text-[#172033]">{s.description}</p>
                  <div className="mt-2 text-xs text-[#5A677D]">
                    Submitted by {s.submittedByName} on {formatDateTime(s.submittedAt)} • Due {formatDate(s.dueDate)}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
