"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GitBranch, Lock, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { LoadingSkeleton, PageHeader } from "@/components/ui/states";
import { formatBytes, formatDateTime } from "@/lib/utils";

function VersionControlContent() {
  const searchParams = useSearchParams();
  const initialDrawingId = searchParams.get("drawingId");
  const { drawings, versions, uploadDrawingOrRevision } = useArchFlow();

  const [selectedDrawingId, setSelectedDrawingId] = useState(
    initialDrawingId || drawings[0]?.id || ""
  );
  const drawing = drawings.find((d) => d.id === selectedDrawingId) ?? drawings[0];
  const drawingVersions = versions.filter((v) => v.drawingId === drawing?.id);

  const [compareA, setCompareA] = useState(drawingVersions[0]?.id ?? "");
  const [compareB, setCompareB] = useState(drawingVersions[1]?.id ?? drawingVersions[0]?.id ?? "");

  if (!drawing) return <LoadingSkeleton rows={3} />;

  const verA = drawingVersions.find((v) => v.id === compareA) ?? drawingVersions[0];
  const verB = drawingVersions.find((v) => v.id === compareB) ?? drawingVersions[1] ?? drawingVersions[0];

  const handleRestoreAsNewVersion = (verId: string) => {
    const target = versions.find((v) => v.id === verId);
    if (!target) return;
    uploadDrawingOrRevision({
      projectId: drawing.projectId,
      drawingId: drawing.id,
      drawingNumber: drawing.drawingNumber,
      discipline: drawing.discipline,
      title: drawing.title,
      description: drawing.description,
      folder: drawing.folder,
      fileName: target.fileName,
      fileType: target.fileType,
      fileSizeBytes: target.fileSizeBytes,
      revisionNotes: `Restored from ${target.versionNumber} (non-destructive new version).`,
    });
  };

  return (
    <div>
      <PageHeader
        title="Immutable Drawing Version Control"
        description="Every revision is preserved permanently. Approved versions are locked; restoring creates a new version."
        actions={
          <Select
            value={drawing.id}
            onChange={(e) => setSelectedDrawingId(e.target.value)}
            className="w-72"
          >
            {drawings.map((d) => (
              <option key={d.id} value={d.id}>
                {d.projectId} • {d.drawingNumber} — {d.title}
              </option>
            ))}
          </Select>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#17365D]" />
              Version Timeline ({drawingVersions.length} records)
            </CardTitle>
            <CardDescription>
              Historical versions cannot be overwritten or deleted.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {drawingVersions.map((v) => {
              const isCurrent = v.id === drawing.currentVersionId;
              return (
                <div
                  key={v.id}
                  className={`rounded-[10px] border p-4 ${
                    isCurrent ? "border-[#17365D] bg-[#17365D]/5" : "border-[#E2E8F0] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#17365D]">{v.versionNumber}</span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#17365D] px-2 py-0.5 text-[10px] font-semibold text-white">
                          CURRENT
                        </span>
                      )}
                      {v.locked && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                          <Lock className="h-3 w-3" /> Locked
                        </span>
                      )}
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#172033]">{v.fileName}</div>
                  <p className="mt-1 text-xs text-[#5A677D]">{v.revisionNotes}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5A677D]">
                    <span>
                      Uploaded by {v.uploadedByName} • {formatDateTime(v.uploadedAt)} • {formatBytes(v.fileSizeBytes)}
                    </span>
                    {!isCurrent && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRestoreAsNewVersion(v.id)}
                      >
                        <RotateCcw className="h-3 w-3" /> Restore as New Version
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compare Selected Versions</CardTitle>
            <CardDescription>Side-by-side metadata and hash comparison.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Select value={verA?.id ?? ""} onChange={(e) => setCompareA(e.target.value)}>
                {drawingVersions.map((v) => (
                  <option key={v.id} value={v.id}>{v.versionNumber}</option>
                ))}
              </Select>
              <Select value={verB?.id ?? ""} onChange={(e) => setCompareB(e.target.value)}>
                {drawingVersions.map((v) => (
                  <option key={v.id} value={v.id}>{v.versionNumber}</option>
                ))}
              </Select>
            </div>
            {verA && verB && (
              <div className="space-y-3 text-xs">
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="font-bold text-[#17365D]">{verA.versionNumber}</div>
                  <div className="mt-1">File: {verA.fileName}</div>
                  <div>Size: {formatBytes(verA.fileSizeBytes)}</div>
                  <div>Hash: {verA.immutableHash}</div>
                </div>
                <div className="rounded-[10px] bg-[#F5F7FA] p-3">
                  <div className="font-bold text-[#476B91]">{verB.versionNumber}</div>
                  <div className="mt-1">File: {verB.fileName}</div>
                  <div>Size: {formatBytes(verB.fileSizeBytes)}</div>
                  <div>Hash: {verB.immutableHash}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DrawingVersionsPage() {
  return (
    <AppShell>
      <Suspense fallback={<LoadingSkeleton rows={3} />}>
        <VersionControlContent />
      </Suspense>
    </AppShell>
  );
}
