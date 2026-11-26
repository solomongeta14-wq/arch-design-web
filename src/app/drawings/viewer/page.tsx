"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Download, Maximize2, MessageSquarePlus, ZoomIn, ZoomOut } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { CommentCategory } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { LoadingSkeleton, PageHeader } from "@/components/ui/states";
import { formatBytes, formatDateTime } from "@/lib/utils";

function DrawingViewerContent() {
  const searchParams = useSearchParams();
  const initialDrawingId = searchParams.get("drawingId");
  const { drawings, versions, comments, submissions, addReviewComment, resolveComment } = useArchFlow();

  const [selectedDrawingId, setSelectedDrawingId] = useState(
    initialDrawingId || drawings[0]?.id || ""
  );
  const drawing = drawings.find((d) => d.id === selectedDrawingId) ?? drawings[0];
  const drawingVersions = versions.filter((v) => v.drawingId === drawing?.id);

  const [selectedVersionId, setSelectedVersionId] = useState(
    drawing?.currentVersionId || drawingVersions[0]?.id || ""
  );
  const activeVersion =
    drawingVersions.find((v) => v.id === selectedVersionId) ?? drawingVersions[0];

  const [zoom, setZoom] = useState(100);
  const [pageNumber, setPageNumber] = useState(1);
  const [pinMode, setPinMode] = useState(false);
  const [draftPin, setDraftPin] = useState<{ x: number; y: number } | null>(null);
  const [category, setCategory] = useState<CommentCategory>("technical_issue");
  const [commentText, setCommentText] = useState("");

  if (!drawing || !activeVersion) {
    return <LoadingSkeleton rows={4} />;
  }

  const versionComments = comments.filter(
    (c) => c.drawingId === drawing.id && c.versionId === activeVersion.id
  );
  const relatedSub = submissions.find((s) => s.versionId === activeVersion.id);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setDraftPin({ x, y });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addReviewComment({
      submissionId: relatedSub?.id ?? "SUB-DIRECT",
      drawingId: drawing.id,
      versionId: activeVersion.id,
      category,
      pageNumber,
      pinX: draftPin?.x ?? 50,
      pinY: draftPin?.y ?? 50,
      content: commentText,
    });
    setCommentText("");
    setDraftPin(null);
    setPinMode(false);
  };

  const isCad = activeVersion.fileType === "DWG" || activeVersion.fileType === "DXF";

  return (
    <div>
      <PageHeader
        title="Drawing Viewer & Annotation"
        description="Inspect drawings in-browser with version-bound location pins and technical comments."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={drawing.id}
              onChange={(e) => {
                const nextD = drawings.find((d) => d.id === e.target.value);
                setSelectedDrawingId(e.target.value);
                if (nextD) setSelectedVersionId(nextD.currentVersionId);
              }}
              className="w-56"
            >
              {drawings.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.drawingNumber} — {d.title}
                </option>
              ))}
            </Select>
            <Select
              value={activeVersion.id}
              onChange={(e) => setSelectedVersionId(e.target.value)}
              className="w-36"
            >
              {drawingVersions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.versionNumber} ({v.status})
                </option>
              ))}
            </Select>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Central Drawing Canvas */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F5F7FA] px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172033]">
              <span>{activeVersion.fileName}</span>
              <StatusBadge status={activeVersion.status} />
            </div>
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.max(60, z - 20))}>
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="px-2 text-xs font-mono">{zoom}%</span>
              <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.min(180, z + 20))}>
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant={pinMode ? "default" : "outline"}
                onClick={() => setPinMode((p) => !p)}
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                {pinMode ? "Click Canvas to Pin" : "Add Pin"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPageNumber((p) => (p === 1 ? 2 : 1))}
              >
                <Maximize2 className="h-3.5 w-3.5" /> Page {pageNumber}/2
              </Button>
            </div>
          </div>

          <div className="relative bg-slate-900 p-6 min-h-[460px] flex items-center justify-center overflow-auto">
            {isCad ? (
              <div className="max-w-md rounded-[12px] border border-amber-400/40 bg-slate-800 p-6 text-center text-white">
                <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
                <h3 className="mt-3 text-base font-semibold">CAD Conversion Service Required</h3>
                <p className="mt-2 text-xs text-slate-300">
                  Native browser preview is available for PDF and raster images.{" "}
                  <strong>{activeVersion.fileType}</strong> CAD files require an external ODA/Forge
                  conversion service to render vector layers in-browser.
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => alert(`Downloading ${activeVersion.fileName} for local CAD inspection.`)}
                >
                  <Download className="h-3.5 w-3.5" /> Download {activeVersion.fileType}
                </Button>
              </div>
            ) : (
              <div
                onClick={handleCanvasClick}
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: "center" }}
                className={`relative w-full max-w-2xl aspect-[16/10] rounded-lg border-2 border-[#476B91] bg-[#0F243E] p-6 text-sky-100 shadow-2xl transition-transform ${
                  pinMode ? "cursor-crosshair" : "cursor-default"
                }`}
              >
                {/* Blueprint Grid Simulation */}
                <div className="h-full w-full border border-sky-400/30 p-4 flex flex-col justify-between">
                  <div className="flex justify-between text-[10px] font-mono text-sky-300">
                    <span>ARCHFLOW ARCHITECTURAL SHEET • {drawing.drawingNumber}</span>
                    <span>SHEET {pageNumber} OF 2 • {activeVersion.versionNumber}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 my-auto opacity-80">
                    <div className="h-24 border border-sky-300/40 rounded-xs flex items-center justify-center text-[10px] font-mono">
                      NORTH ATRIUM
                    </div>
                    <div className="h-24 border border-sky-300/40 rounded-xs flex items-center justify-center text-[10px] font-mono">
                      CORE & EGRESS
                    </div>
                    <div className="h-24 border border-sky-300/40 rounded-xs flex items-center justify-center text-[10px] font-mono">
                      READING HALL
                    </div>
                  </div>
                  <div className="flex justify-between border-t border-sky-400/30 pt-2 text-[10px] font-mono text-sky-300">
                    <span>{drawing.title}</span>
                    <span>HASH: {activeVersion.immutableHash}</span>
                  </div>
                </div>

                {/* Version-specific Comment Pins */}
                {versionComments
                  .filter((c) => c.pageNumber === pageNumber)
                  .map((c, idx) => (
                    <div
                      key={c.id}
                      style={{ left: `${c.pinX}%`, top: `${c.pinY}%` }}
                      title={`${c.authorName}: ${c.content}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold shadow-md ${
                        c.resolved ? "bg-[#15803D] text-white" : "bg-[#D97706] text-white"
                      }`}
                    >
                      {idx + 1}
                    </div>
                  ))}

                {draftPin && (
                  <div
                    style={{ left: `${draftPin.x}%`, top: `${draftPin.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full border-2 border-white bg-[#DC2626] animate-pulse"
                  />
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Side Panel: Metadata & Version-Bound Comments */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Version Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#5A677D]">
              <div><strong className="text-[#172033]">Version:</strong> {activeVersion.versionNumber}</div>
              <div><strong className="text-[#172033]">Uploader:</strong> {activeVersion.uploadedByName}</div>
              <div><strong className="text-[#172033]">Size:</strong> {formatBytes(activeVersion.fileSizeBytes)}</div>
              <div><strong className="text-[#172033]">Notes:</strong> {activeVersion.revisionNotes}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments on {activeVersion.versionNumber} ({versionComments.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleAddComment} className="space-y-2.5 border-b border-[#E2E8F0] pb-3">
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CommentCategory)}
                >
                  <option value="technical_issue">Technical Issue</option>
                  <option value="missing_information">Missing Information</option>
                  <option value="correction">Correction</option>
                  <option value="compliance_concern">Compliance Concern</option>
                  <option value="observation">Observation</option>
                </Select>
                <Textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add version-specific finding..."
                  className="min-h-[70px]"
                />
                <Button type="submit" size="sm" className="w-full">
                  Post Comment on {activeVersion.versionNumber}
                </Button>
              </form>

              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {versionComments.map((c, idx) => (
                  <div key={c.id} className="rounded-[10px] border border-[#E2E8F0] p-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#17365D]">
                        #{idx + 1} • {c.category.replace(/_/g, " ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolveComment(c.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] hover:underline"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {c.resolved ? "Resolved" : "Mark Resolved"}
                      </button>
                    </div>
                    <p className="mt-1 text-[#172033]">{c.content}</p>
                    <div className="mt-1 text-[10px] text-[#5A677D]">
                      {c.authorName} • {formatDateTime(c.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DrawingViewerPage() {
  return (
    <AppShell>
      <Suspense fallback={<LoadingSkeleton rows={4} />}>
        <DrawingViewerContent />
      </Suspense>
    </AppShell>
  );
}
