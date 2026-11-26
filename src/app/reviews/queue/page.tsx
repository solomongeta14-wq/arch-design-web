"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

export default function ReviewQueuePage() {
  const {
    currentUser,
    submissions,
    drawings,
    comments,
    submitReviewRecommendation,
    resolveComment,
  } = useArchFlow();

  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id ?? "");
  const [recommendation, setRecommendation] = useState<"approve" | "request_revision" | "reject">("approve");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState("");

  const canReview = currentUser ? PERMISSIONS.canReviewAndRecommend(currentUser.role) : false;
  const activeSub = submissions.find((s) => s.id === selectedSubId) ?? submissions[0];
  const subComments = activeSub
    ? comments.filter((c) => c.versionId === activeSub.versionId)
    : [];

  const handleRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSub || !notes.trim()) return;
    submitReviewRecommendation(activeSub.id, recommendation, notes);
    setNotes("");
    setFeedback(`Recommendation "${recommendation}" recorded for ${activeSub.referenceCode}.`);
  };

  return (
    <AppShell>
      <PageHeader
        title="Technical Review Queue & Findings"
        description="Inspect submitted versions, track version-bound comments, and record reviewer recommendations."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Incoming & Active Reviews</CardTitle>
            <CardDescription>Select a submission to inspect findings and submit a recommendation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {submissions.map((s) => {
              const d = drawings.find((x) => x.id === s.drawingId);
              const isSelected = activeSub?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSubId(s.id)}
                  className={`cursor-pointer rounded-[10px] border p-4 transition-colors ${
                    isSelected ? "border-[#17365D] bg-[#17365D]/5" : "border-[#E2E8F0] hover:bg-[#F5F7FA]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D]">
                      {s.referenceCode} • {d?.drawingNumber} ({s.versionNumber})
                    </span>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#172033]">{s.description}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#5A677D]">
                    <span>Submitted by {s.submittedByName} • Due {formatDate(s.dueDate)}</span>
                    <Link href={`/drawings/viewer?drawingId=${s.drawingId}`} className="font-semibold text-[#17365D] hover:underline">
                      Open in Viewer
                    </Link>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {activeSub && (
            <Card>
              <CardHeader>
                <CardTitle>Findings on {activeSub.versionNumber}</CardTitle>
                <CardDescription>{subComments.length} comment(s) tied to this version</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {subComments.length === 0 ? (
                  <p className="text-xs text-[#5A677D]">No comments recorded for this version yet.</p>
                ) : (
                  subComments.map((c) => (
                    <div key={c.id} className="rounded-[8px] border border-[#E2E8F0] p-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#17365D]">{c.category.replace(/_/g, " ")}</span>
                        <button
                          type="button"
                          onClick={() => resolveComment(c.id)}
                          className="inline-flex items-center gap-1 text-[#15803D] hover:underline"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {c.resolved ? "Resolved" : "Resolve"}
                        </button>
                      </div>
                      <p className="mt-1 text-[#172033]">{c.content}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {canReview && activeSub && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-[#17365D]" />
                  Reviewer Recommendation
                </CardTitle>
                <CardDescription>
                  Separate from formal approval; advises the Approving Officer.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRecommend} className="space-y-3">
                  {feedback && (
                    <div className="rounded-[8px] border border-green-200 bg-green-50 p-2.5 text-xs text-[#15803D]">
                      {feedback}
                    </div>
                  )}
                  <div>
                    <FieldLabel required>Recommendation</FieldLabel>
                    <Select
                      value={recommendation}
                      onChange={(e) =>
                        setRecommendation(e.target.value as "approve" | "request_revision" | "reject")
                      }
                    >
                      <option value="approve">Recommend Approval</option>
                      <option value="request_revision">Request Revision</option>
                      <option value="reject">Recommend Rejection</option>
                    </Select>
                  </div>
                  <div>
                    <FieldLabel required>Technical Review Notes</FieldLabel>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Document compliance checks and summary..."
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Submit Recommendation</Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
