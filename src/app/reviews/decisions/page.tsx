"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { DecisionOutcome } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ErrorBanner, PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function ApprovalDecisionsPage() {
  const {
    currentUser,
    submissions,
    decisions,
    comments,
    drawings,
    issueApprovalDecision,
  } = useArchFlow();

  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id ?? "");
  const [decision, setDecision] = useState<DecisionOutcome>("approved");
  const [reason, setReason] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canApprove = currentUser ? PERMISSIONS.canApproveOrReject(currentUser.role) : false;
  const activeSub = submissions.find((s) => s.id === selectedSubId) ?? submissions[0];
  const unresolvedCount = activeSub
    ? comments.filter((c) => c.versionId === activeSub.versionId && !c.resolved).length
    : 0;

  const handleConfirmDecision = () => {
    setError("");
    setSuccess("");
    if (!activeSub || !reason.trim()) {
      setError("Decision notes/reason are required.");
      setConfirmOpen(false);
      return;
    }
    const res = issueApprovalDecision({
      submissionId: activeSub.id,
      decision,
      reason,
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setError(res.error ?? "Decision could not be recorded.");
      return;
    }
    setReason("");
    setSuccess(`Formal decision "${decision}" recorded and version locked if approved.`);
  };

  return (
    <AppShell>
      <PageHeader
        title="Formal Approval & Rejection Decisions"
        description="Authorized officers issue formal decisions with separation-of-duties enforcement and permanent history."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#17365D]" />
              Issue Formal Decision
            </CardTitle>
            <CardDescription>
              {canApprove
                ? "Select a submission and record your formal decision."
                : "Read-only view. Only an Approving Officer can issue formal decisions."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && <ErrorBanner message={error} />}
            {success && (
              <div className="rounded-[10px] border border-green-200 bg-green-50 p-3 text-xs text-[#15803D]">
                {success}
              </div>
            )}

            <div>
              <FieldLabel required>Submission Under Consideration</FieldLabel>
              <Select value={activeSub?.id ?? ""} onChange={(e) => setSelectedSubId(e.target.value)}>
                {submissions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.referenceCode} ({s.versionNumber}) — {s.status.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>

            {activeSub && (
              <div className="rounded-[10px] bg-[#F5F7FA] p-3.5 text-xs space-y-1.5">
                <div><strong>Reviewer Recommendation:</strong> {activeSub.reviewerRecommendation ?? "None yet"}</div>
                <div><strong>Reviewer Notes:</strong> {activeSub.recommendationNotes ?? "—"}</div>
                <div>
                  <strong>Unresolved Comments on {activeSub.versionNumber}:</strong>{" "}
                  <span className={unresolvedCount > 0 ? "font-bold text-[#DC2626]" : "text-[#15803D]"}>
                    {unresolvedCount}
                  </span>
                </div>
              </div>
            )}

            {canApprove && activeSub && (
              <>
                <div>
                  <FieldLabel required>Formal Decision</FieldLabel>
                  <Select value={decision} onChange={(e) => setDecision(e.target.value as DecisionOutcome)}>
                    <option value="approved">Approve (Locks Version)</option>
                    <option value="request_revision">Request Revision</option>
                    <option value="returned">Return for Clarification</option>
                    <option value="rejected">Reject</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel required>Official Decision Reason</FieldLabel>
                  <Textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Provide formal justification for the permanent audit record..."
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant={decision === "rejected" ? "destructive" : "default"}
                  onClick={() => {
                    if (!reason.trim()) {
                      setError("Please enter official decision notes before confirming.");
                      return;
                    }
                    setError("");
                    setConfirmOpen(true);
                  }}
                >
                  Record Formal Decision
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Permanent Decision History</CardTitle>
            <CardDescription>Immutable log of all formal approval and rejection events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {decisions.map((dec) => {
              const d = drawings.find((x) => x.id === dec.drawingId);
              return (
                <div key={dec.id} className="rounded-[10px] border border-[#E2E8F0] p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D]">
                      {dec.referenceNumber} • {d?.drawingNumber ?? dec.drawingId} ({dec.versionNumber})
                    </span>
                    <StatusBadge status={dec.decision} />
                  </div>
                  <p className="mt-1.5 text-xs text-[#172033]">{dec.reason}</p>
                  <div className="mt-2 text-[11px] text-[#5A677D]">
                    Officer: {dec.officerName} • {formatDateTime(dec.decidedAt)}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Formal Workflow Decision"
        description="This decision is permanently recorded in the audit trail and cannot be deleted."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#172033]">
            You are about to issue <strong>{decision.replace(/_/g, " ").toUpperCase()}</strong> for{" "}
            <strong>{activeSub?.referenceCode}</strong> ({activeSub?.versionNumber}).
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button
              variant={decision === "rejected" ? "destructive" : "default"}
              onClick={handleConfirmDecision}
            >
              Confirm & Record
            </Button>
          </div>
        </div>
      </Dialog>
    </AppShell>
  );
}
