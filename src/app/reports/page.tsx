"use client";

import React from "react";
import { BarChart3, Download } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/states";

export default function ReportsPage() {
  const { projects, drawings, versions, decisions, tasks, getProjectProgress } = useArchFlow();

  const approvedCount = decisions.filter((d) => d.decision === "approved").length;
  const rejectedOrRevCount = decisions.filter((d) => d.decision !== "approved").length;
  const avgVersionsPerDrawing = drawings.length
    ? (versions.length / drawings.length).toFixed(1)
    : "0.0";

  const exportReport = () => {
    const lines = [
      "Project ID,Project Name,Status,Progress %",
      ...projects.map((p) => `${p.id},"${p.name}",${p.status},${getProjectProgress(p.id)}`),
    ].join("\n");
    const blob = new Blob([lines], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "archflow-analytics-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <PageHeader
        title="Reports & Analytics"
        description="Operational metrics for project delivery, revision frequency, and approval throughput."
        actions={
          <Button size="sm" variant="outline" onClick={exportReport}>
            <Download className="h-4 w-4" /> Export Report (CSV)
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium uppercase text-[#5A677D]">Total Projects</div>
            <div className="mt-2 text-2xl font-bold">{projects.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium uppercase text-[#5A677D]">Formal Approvals</div>
            <div className="mt-2 text-2xl font-bold text-[#15803D]">{approvedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium uppercase text-[#5A677D]">Revisions / Rejections</div>
            <div className="mt-2 text-2xl font-bold text-[#D97706]">{rejectedOrRevCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium uppercase text-[#5A677D]">Avg Versions / Drawing</div>
            <div className="mt-2 text-2xl font-bold text-[#17365D]">{avgVersionsPerDrawing}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#17365D]" />
              Project Completion Progress
            </CardTitle>
            <CardDescription>Calculated directly from tasks and milestones.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.map((p) => {
              const prog = getProjectProgress(p.id);
              return (
                <div key={p.id}>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span>{p.id} — {p.name}</span>
                    <span>{prog}%</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-[#17365D] rounded-full" style={{ width: `${prog}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Task Status Distribution</CardTitle>
            <CardDescription>Workload breakdown across all active work items.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {["to_do", "in_progress", "under_review", "blocked", "completed"].map((st) => {
              const count = tasks.filter((t) => t.status === st).length;
              return (
                <div key={st} className="flex items-center justify-between rounded-[10px] bg-[#F5F7FA] px-3 py-2">
                  <span className="capitalize font-medium">{st.replace(/_/g, " ")}</span>
                  <span className="font-bold text-[#17365D]">{count}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
