"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, FileUp, Folder, GitBranch, ScanEye, Search, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { Discipline, DrawingVersion } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorBanner, PageHeader } from "@/components/ui/states";
import { formatBytes, formatDate } from "@/lib/utils";

export default function DrawingLibraryPage() {
  const {
    currentUser,
    projects,
    drawings,
    versions,
    uploadDrawingOrRevision,
    toggleArchiveDrawing,
  } = useArchFlow();

  const [search, setSearch] = useState("");
  const [disciplineFilter, setDisciplineFilter] = useState("all");
  const [uploadOpen, setUploadOpen] = useState(false);

  const [projectId, setProjectId] = useState(projects[0]?.id ?? "PRJ-2026-001");
  const [existingDrawingId, setExistingDrawingId] = useState("");
  const [drawingNumber, setDrawingNumber] = useState("");
  const [discipline, setDiscipline] = useState<Discipline>("Architectural");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [folder, setFolder] = useState("01 - Architectural Plans");
  const [fileName, setFileName] = useState("A-102_Level02_FloorPlan_v1.0.pdf");
  const [fileType, setFileType] = useState<DrawingVersion["fileType"]>("PDF");
  const [fileSizeBytes, setFileSizeBytes] = useState(3450000);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [error, setError] = useState("");

  const canUpload = currentUser ? PERMISSIONS.canUploadDrawing(currentUser.role) : false;
  const canArchive = currentUser ? PERMISSIONS.canArchiveOrRestore(currentUser.role) : false;

  const visibleDrawings = useMemo(() => {
    return drawings.filter((d) => {
      if (d.archived) return false;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        d.drawingNumber.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.projectId.toLowerCase().includes(q);
      const matchesDisc = disciplineFilter === "all" || d.discipline === disciplineFilter;
      return matchesSearch && matchesDisc;
    });
  }, [drawings, search, disciplineFilter]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!existingDrawingId && (!drawingNumber.trim() || !title.trim())) {
      setError("Drawing number and title are required for a new drawing.");
      return;
    }
    if (!revisionNotes.trim()) {
      setError("Revision notes are required to maintain version traceability.");
      return;
    }

    const res = uploadDrawingOrRevision({
      projectId,
      drawingId: existingDrawingId || undefined,
      drawingNumber: existingDrawingId
        ? drawings.find((d) => d.id === existingDrawingId)?.drawingNumber ?? ""
        : drawingNumber,
      discipline,
      title,
      description,
      folder,
      fileName,
      fileType,
      fileSizeBytes,
      revisionNotes,
    });

    if (!res.ok) {
      setError(res.error ?? "Upload failed.");
      return;
    }

    setUploadOpen(false);
    setDrawingNumber("");
    setTitle("");
    setRevisionNotes("");
    setExistingDrawingId("");
  };

  return (
    <AppShell>
      <PageHeader
        title="Drawing Upload & Document Library"
        description="Manage PDF, image, and CAD (DWG/DXF) drawings with immutable revision tracking."
        actions={
          canUpload && (
            <Button onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" /> Upload Drawing / Revision
            </Button>
          )
        }
      />

      <Card className="mb-6">
        <CardContent className="pt-4 pb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by drawing number (e.g. A-101), title, or project ID..."
              className="pl-9"
            />
          </div>
          <Select
            value={disciplineFilter}
            onChange={(e) => setDisciplineFilter(e.target.value)}
            className="sm:w-48"
          >
            <option value="all">All Disciplines</option>
            <option value="Architectural">Architectural</option>
            <option value="Structural">Structural</option>
            <option value="Electrical">Electrical</option>
            <option value="Mechanical">Mechanical</option>
          </Select>
        </CardContent>
      </Card>

      {visibleDrawings.length === 0 ? (
        <EmptyState
          title="No active drawings found"
          description="Upload a new drawing or clear your discipline filter."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleDrawings.map((d) => {
            const cur = versions.find((v) => v.id === d.currentVersionId);
            const totalVersions = versions.filter((v) => v.drawingId === d.id).length;
            return (
              <Card key={d.id} className="flex flex-col justify-between">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D]">
                      {d.projectId} • {d.drawingNumber}
                    </span>
                    {cur && <StatusBadge status={cur.status} />}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#172033]">{d.title}</h3>
                  <p className="mt-1 text-xs text-[#5A677D] line-clamp-2">{d.description}</p>

                  <div className="mt-4 space-y-1.5 rounded-[10px] bg-[#F5F7FA] p-3 text-xs text-[#5A677D]">
                    <div className="flex items-center gap-1.5">
                      <Folder className="h-3.5 w-3.5 text-[#476B91]" />
                      <span>{d.folder}</span>
                    </div>
                    {cur && (
                      <>
                        <div>
                          Current: <strong className="text-[#172033]">{cur.versionNumber}</strong> ({cur.fileType} •{" "}
                          {formatBytes(cur.fileSizeBytes)})
                        </div>
                        <div>
                          Updated {formatDate(cur.uploadedAt)} • {totalVersions} total version(s)
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/drawings/viewer?drawingId=${d.id}`}>
                      <Button size="sm" variant="outline">
                        <ScanEye className="h-3.5 w-3.5" /> Viewer
                      </Button>
                    </Link>
                    <Link href={`/drawings/versions?drawingId=${d.id}`}>
                      <Button size="sm" variant="outline">
                        <GitBranch className="h-3.5 w-3.5" /> Versions
                      </Button>
                    </Link>
                    {canArchive && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleArchiveDrawing(d.id, true)}
                        title="Archive drawing"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Drawing or New Immutable Revision"
        description="Every revision is stored separately; prior versions are never overwritten."
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          {error && <ErrorBanner message={error} />}

          <div>
            <FieldLabel>Upload Mode</FieldLabel>
            <Select
              value={existingDrawingId}
              onChange={(e) => setExistingDrawingId(e.target.value)}
            >
              <option value="">Create New Drawing Record</option>
              {drawings
                .filter((d) => !d.archived)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    New Revision for {d.drawingNumber} — {d.title}
                  </option>
                ))}
            </Select>
          </div>

          {!existingDrawingId && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel required>Project</FieldLabel>
                  <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.id}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel required>Discipline</FieldLabel>
                  <Select value={discipline} onChange={(e) => setDiscipline(e.target.value as Discipline)}>
                    <option value="Architectural">Architectural</option>
                    <option value="Structural">Structural</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Mechanical">Mechanical</option>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel required>Drawing Number</FieldLabel>
                  <Input
                    value={drawingNumber}
                    onChange={(e) => setDrawingNumber(e.target.value)}
                    placeholder="e.g. A-102"
                    required
                  />
                </div>
                <div>
                  <FieldLabel>Folder</FieldLabel>
                  <Input value={folder} onChange={(e) => setFolder(e.target.value)} />
                </div>
              </div>
              <div>
                <FieldLabel required>Drawing Title</FieldLabel>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Level 02 Mezzanine Plan"
                  required
                />
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </>
          )}

          <div className="rounded-[10px] border border-dashed border-[#CBD5E1] bg-[#F5F7FA] p-3">
            <FieldLabel required>Select File (PDF, PNG, JPG, DWG, DXF)</FieldLabel>
            <label className="mt-1 flex cursor-pointer items-center gap-2 text-xs text-[#476B91]">
              <FileUp className="h-4 w-4" />
              <span>{fileName}</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg,.dwg,.dxf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFileName(f.name);
                    setFileSizeBytes(f.size);
                    const ext = f.name.split(".").pop()?.toUpperCase();
                    if (ext === "DWG" || ext === "DXF" || ext === "PNG" || ext === "JPG" || ext === "PDF") {
                      setFileType(ext);
                    }
                  }
                }}
              />
            </label>
          </div>

          <div>
            <FieldLabel required>Revision Notes</FieldLabel>
            <Textarea
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="Describe changes in this revision..."
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit">Store Immutable Version</Button>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
