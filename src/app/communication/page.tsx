"use client";

import React, { useState } from "react";
import { Paperclip, Search, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { ROLE_META } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function ProjectCommunicationPage() {
  const { projects, messages, sendMessage } = useArchFlow();
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "PRJ-2026-001");
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [attachment, setAttachment] = useState("");

  const projMessages = messages.filter((m) => {
    if (m.projectId !== projectId) return false;
    if (!search.trim()) return true;
    return (
      m.content.toLowerCase().includes(search.toLowerCase()) ||
      m.senderName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(projectId, text, attachment || undefined);
    setText("");
    setAttachment("");
  };

  return (
    <AppShell>
      <PageHeader
        title="Project Communication"
        description="Project-scoped discussions restricted to authorized project participants."
        actions={
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-64">
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
            ))}
          </Select>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle>Conversation Thread — {projectId}</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {projMessages.map((m) => (
              <div key={m.id} className="rounded-[10px] border border-[#E2E8F0] bg-[#F5F7FA] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#17365D]">
                    {m.senderName}{" "}
                    <span className="font-normal text-[#5A677D]">({ROLE_META[m.senderRole].shortLabel})</span>
                  </span>
                  <span className="text-[#5A677D]">{formatDateTime(m.createdAt)}</span>
                </div>
                <p className="mt-1.5 text-sm text-[#172033]">{m.content}</p>
                {m.attachmentName && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white border border-[#E2E8F0] px-2.5 py-1 text-xs text-[#476B91]">
                    <Paperclip className="h-3 w-3" /> {m.attachmentName}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex flex-col sm:flex-row gap-2 border-t border-[#E2E8F0] pt-4">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a project update or query..."
              className="flex-1"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#5A677D] hover:bg-slate-50 h-10">
              <Paperclip className="h-4 w-4" />
              <span className="truncate max-w-[100px]">{attachment || "Attach"}</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? "")}
              />
            </label>
            <Button type="submit">
              <Send className="h-4 w-4" /> Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
