"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  FolderKanban,
  GitBranch,
  Layers,
  Plus,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useArchFlow } from "@/lib/store";
import { ROLE_META } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#5A677D]">{label}</p>
            <p className="mt-2 text-2xl font-bold text-[#172033]">{value}</p>
            {sub && <p className="mt-1 text-xs text-[#5A677D]">{sub}</p>}
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#17365D]/10 text-[#17365D]">
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RoleDashboardView() {
  const {
    currentUser,
    organizations,
    users,
    projects,
    requests,
    drawings,
    versions,
    submissions,
    comments,
    signatures,
    tasks,
    milestones,
    updateOrganizationStatus,
    acceptProjectRequest,
    getProjectProgress,
  } = useArchFlow();

  if (!currentUser) return null;
  const role = currentUser.role;
  const roleMeta = ROLE_META[role];

  const pendingOrgs = organizations.filter((o) => o.status === "pending");
  const pendingRequests = requests.filter((r) => r.status === "submitted");
  const activeReviews = submissions.filter((s) => ["submitted", "in_review"].includes(s.status));
  const awaitingApproval = submissions.filter((s) =>
    ["recommended_approve", "recommended_revision", "submitted", "in_review"].includes(s.status)
  );
  const pendingSignatures = signatures.filter((s) => s.status === "pending");
  const myTasks = tasks.filter((t) => t.assigneeId === currentUser.id);
  const unresolvedComments = comments.filter((c) => !c.resolved);

  return (
    <div>
      <PageHeader
        title={`${roleMeta.label} Dashboard`}
        description={roleMeta.description}
        actions={
          <>
            {(role === "client" || role === "org_admin" || role === "project_manager") && (
              <Link href="/requests/new">
                <Button size="sm">
                  <Plus className="h-4 w-4" /> New Project Request
                </Button>
              </Link>
            )}
            {(role === "architect_engineer" || role === "project_manager") && (
              <Link href="/drawings">
                <Button size="sm">
                  <Layers className="h-4 w-4" /> Upload Drawing
                </Button>
              </Link>
            )}
            {role === "reviewer" && (
              <Link href="/reviews/queue">
                <Button size="sm">
                  <ClipboardCheck className="h-4 w-4" /> Open Review Queue
                </Button>
              </Link>
            )}
            {role === "approving_officer" && (
              <Link href="/reviews/decisions">
                <Button size="sm">
                  <ShieldCheck className="h-4 w-4" /> Pending Decisions
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* KPI Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {role === "super_admin" && (
          <>
            <KpiCard label="Organizations" value={organizations.length} sub={`${pendingOrgs.length} pending verification`} icon={Building2} />
            <KpiCard label="Platform Users" value={users.length} sub="Across all verified firms" icon={Users} />
            <KpiCard label="Active Projects" value={projects.length} sub={`${pendingRequests.length} incoming requests`} icon={FolderKanban} />
            <KpiCard label="Pending Reviews" value={activeReviews.length} sub={`${pendingSignatures.length} signatures pending`} icon={ClipboardCheck} />
          </>
        )}

        {role === "org_admin" && (
          <>
            <KpiCard label="Organization Projects" value={projects.length} sub="Active & approved" icon={FolderKanban} />
            <KpiCard label="Staff Members" value={users.filter((u) => u.organizationId === currentUser.organizationId).length} sub="Licensed architects & staff" icon={Users} />
            <KpiCard label="Incoming Requests" value={pendingRequests.length} sub="Ready for acceptance" icon={Send} />
            <KpiCard label="Pending Signatures" value={pendingSignatures.length} sub="Authorized sign-off" icon={FileSignature} />
          </>
        )}

        {role === "project_manager" && (
          <>
            <KpiCard label="Managed Projects" value={projects.length} sub="Calculated milestone progress" icon={FolderKanban} />
            <KpiCard label="Open Tasks" value={tasks.filter((t) => t.status !== "completed").length} sub={`${tasks.filter((t) => t.status === "blocked").length} blocked`} icon={CheckCircle2} />
            <KpiCard label="Active Submissions" value={submissions.length} sub={`${activeReviews.length} in review`} icon={Send} />
            <KpiCard label="Milestones" value={milestones.length} sub={`${milestones.filter((m) => m.status === "overdue").length} overdue`} icon={GitBranch} />
          </>
        )}

        {role === "architect_engineer" && (
          <>
            <KpiCard label="My Assigned Tasks" value={myTasks.length} sub={`${myTasks.filter((t) => t.status !== "completed").length} active`} icon={CheckCircle2} />
            <KpiCard label="Managed Drawings" value={drawings.length} sub={`${versions.length} immutable versions`} icon={Layers} />
            <KpiCard label="Open Review Comments" value={unresolvedComments.length} sub="Tied to specific versions" icon={ClipboardCheck} />
            <KpiCard label="My Submissions" value={submissions.filter((s) => s.submittedById === currentUser.id).length} sub="Submitted for review" icon={Send} />
          </>
        )}

        {role === "reviewer" && (
          <>
            <KpiCard label="Review Queue" value={activeReviews.length} sub="Submissions awaiting technical review" icon={ClipboardCheck} />
            <KpiCard label="Open Findings" value={unresolvedComments.length} sub="Unresolved version comments" icon={Layers} />
            <KpiCard label="Recommended" value={submissions.filter((s) => s.reviewerRecommendation).length} sub="Ready for Approving Officer" icon={ShieldCheck} />
            <KpiCard label="Total Versions" value={versions.length} sub="Immutable drawing records" icon={GitBranch} />
          </>
        )}

        {role === "approving_officer" && (
          <>
            <KpiCard label="Awaiting Decision" value={awaitingApproval.length} sub="Formal approval or rejection" icon={ShieldCheck} />
            <KpiCard label="Pending Signatures" value={pendingSignatures.length} sub="Verified PKI signature queue" icon={FileSignature} />
            <KpiCard label="Approved Versions" value={versions.filter((v) => v.status === "approved").length} sub="Locked against editing" icon={CheckCircle2} />
            <KpiCard label="Active Projects" value={projects.length} sub="Platform-wide oversight" icon={FolderKanban} />
          </>
        )}

        {role === "client" && (
          <>
            <KpiCard label="My Projects" value={projects.length} sub="Authorized client workspaces" icon={FolderKanban} />
            <KpiCard label="Project Requests" value={requests.length} sub={`${pendingRequests.length} awaiting review`} icon={Send} />
            <KpiCard label="Approved Documents" value={versions.filter((v) => v.status === "approved").length} sub="Ready for download" icon={CheckCircle2} />
            <KpiCard label="Signed Deliverables" value={signatures.filter((s) => s.status === "signed").length} sub="Verified signed records" icon={FileSignature} />
          </>
        )}

        {role === "document_controller" && (
          <>
            <KpiCard label="Drawing Register" value={drawings.length} sub={`${drawings.filter((d) => d.archived).length} archived`} icon={Layers} />
            <KpiCard label="Immutable Versions" value={versions.length} sub={`${versions.filter((v) => v.locked).length} locked`} icon={GitBranch} />
            <KpiCard label="Pending Signatures" value={pendingSignatures.length} sub="Distribution readiness" icon={FileSignature} />
            <KpiCard label="Active Submissions" value={submissions.length} sub="Controlled transmittals" icon={Send} />
          </>
        )}
      </div>

      {/* Role-Specific Operational Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Super Admin: Organization Verification Queue */}
        {role === "super_admin" && (
          <Card>
            <CardHeader>
              <CardTitle>Organization Verification Queue</CardTitle>
              <CardDescription>Verify or suspend registered architecture and engineering firms.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {organizations.map((org) => (
                <div
                  key={org.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#172033]">{org.name}</span>
                      <StatusBadge status={org.status} />
                    </div>
                    <div className="text-xs text-[#5A677D] mt-0.5">
                      {org.type} • License: {org.licenseNumber}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {org.status !== "verified" && (
                      <Button size="sm" variant="success" onClick={() => updateOrganizationStatus(org.id, "verified")}>
                        Verify
                      </Button>
                    )}
                    {org.status !== "suspended" && (
                      <Button size="sm" variant="outline" onClick={() => updateOrganizationStatus(org.id, "suspended")}>
                        Suspend
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Incoming Client Project Requests (Admin & PM) */}
        {(role === "super_admin" || role === "org_admin" || role === "project_manager") && (
          <Card>
            <CardHeader>
              <CardTitle>Client Project Requests</CardTitle>
              <CardDescription>Review submitted client briefs and convert into active projects.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[#476B91]">{req.referenceCode}</span>
                      <StatusBadge status={req.status} />
                    </div>
                    <div className="text-sm font-semibold text-[#172033] mt-0.5">{req.title}</div>
                    <div className="text-xs text-[#5A677D]">
                      {req.clientName} • Target: {formatDate(req.targetDate)}
                    </div>
                  </div>
                  {req.status === "submitted" && (
                    <Button size="sm" onClick={() => acceptProjectRequest(req.id)}>
                      Accept & Create Project
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Projects Overview Card (All roles) */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Active Projects</CardTitle>
                <CardDescription>Progress calculated automatically from tasks and milestones.</CardDescription>
              </div>
              <Link href="/projects" className="text-xs font-semibold text-[#17365D] hover:underline">
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.map((p) => {
              const progress = getProjectProgress(p.id);
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="block rounded-[10px] border border-[#E2E8F0] p-3 hover:border-[#17365D] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#476B91]">{p.id}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#172033]">{p.name}</div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-[#17365D] rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-[#172033]">{progress}%</span>
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>

        {/* Active Submissions & Review Queue */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Design Submissions</CardTitle>
                <CardDescription>Version-specific submissions in review or awaiting decision.</CardDescription>
              </div>
              <Link href="/reviews/queue" className="text-xs font-semibold text-[#17365D] hover:underline">
                Review Queue
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {submissions.map((s) => (
              <div key={s.id} className="rounded-[10px] border border-[#E2E8F0] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#476B91]">
                    {s.referenceCode} • {s.versionNumber}
                  </span>
                  <StatusBadge status={s.status} />
                </div>
                <div className="mt-1 text-sm font-medium text-[#172033]">{s.description}</div>
                <div className="mt-1 text-xs text-[#5A677D]">
                  Submitted by {s.submittedByName} • Due {formatDate(s.dueDate)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
