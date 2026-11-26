"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, LayoutGrid, List, Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";

export default function AllProjectsPage() {
  const { projects, getProjectProgress, currentUser } = useArchFlow();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState<"id" | "name" | "targetDate">("id");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    return projects
      .filter((p) => {
        if (currentUser?.role === "client" && p.clientId !== currentUser.id) return false;
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          p.id.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q) ||
          p.managerName.toLowerCase().includes(q);
        const matchesStatus = statusFilter === "all" || p.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a[sortField].localeCompare(b[sortField]));
  }, [projects, search, statusFilter, sortField, currentUser]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const exportCsv = () => {
    const headers = ["Project ID", "Name", "Client", "Category", "Manager", "Status", "Target Date", "Progress"];
    const rows = filtered.map((p) => [
      p.id,
      `"${p.name}"`,
      `"${p.clientName}"`,
      `"${p.category}"`,
      `"${p.managerName}"`,
      p.status,
      p.targetDate,
      `${getProjectProgress(p.id)}%`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "archflow-projects.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <PageHeader
        title="All Projects"
        description="Searchable register of architecture and engineering projects accessible to your role."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            {(currentUser?.role === "client" ||
              currentUser?.role === "org_admin" ||
              currentUser?.role === "project_manager" ||
              currentUser?.role === "super_admin") && (
              <Link href="/requests/new">
                <Button size="sm">
                  <Plus className="h-4 w-4" /> New Project Request
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* Search & Filter Toolbar */}
      <Card className="mb-6">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by project ID, name, client, or manager..."
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-40"
              >
                <option value="all">All Statuses</option>
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="archived">Archived</option>
              </Select>
              <Select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as "id" | "name" | "targetDate")}
                className="w-40"
              >
                <option value="id">Sort: Project ID</option>
                <option value="name">Sort: Name</option>
                <option value="targetDate">Sort: Target Date</option>
              </Select>
              <div className="flex rounded-[10px] border border-[#E2E8F0] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-label="Table view"
                  className={`rounded-[8px] p-1.5 ${viewMode === "table" ? "bg-[#17365D] text-white" : "text-slate-500"}`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("card")}
                  aria-label="Card view"
                  className={`rounded-[8px] p-1.5 ${viewMode === "card" ? "bg-[#17365D] text-white" : "text-slate-500"}`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {paged.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description="Try clearing your search or status filter to see accessible projects."
        />
      ) : viewMode === "table" ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA] text-xs font-semibold uppercase tracking-wider text-[#5A677D]">
                <tr>
                  <th className="px-4 py-3">Project ID</th>
                  <th className="px-4 py-3">Project Name</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Manager</th>
                  <th className="px-4 py-3">Target Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {paged.map((p) => {
                  const prog = getProjectProgress(p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#F5F7FA]/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#476B91]">{p.id}</td>
                      <td className="px-4 py-3 font-medium text-[#172033]">{p.name}</td>
                      <td className="px-4 py-3 text-[#5A677D]">{p.clientName}</td>
                      <td className="px-4 py-3 text-[#5A677D]">{p.managerName}</td>
                      <td className="px-4 py-3 text-[#5A677D]">{formatDate(p.targetDate)}</td>
                      <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-slate-200 overflow-hidden">
                            <div className="h-full bg-[#17365D]" style={{ width: `${prog}%` }} />
                          </div>
                          <span className="text-xs font-medium">{prog}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/projects/${p.id}`}>
                          <Button size="sm" variant="outline">Open Workspace</Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#5A677D]">
            <span>Showing {paged.length} of {filtered.length} projects</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paged.map((p) => {
            const prog = getProjectProgress(p.id);
            return (
              <Card key={p.id}>
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#476B91]">{p.id}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#172033]">{p.name}</h3>
                  <p className="mt-1 text-xs text-[#5A677D]">{p.clientName} • {p.siteLocation}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-[#17365D]" style={{ width: `${prog}%` }} />
                    </div>
                    <span className="text-xs font-semibold">{prog}%</span>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Link href={`/projects/${p.id}`}>
                      <Button size="sm">Open Workspace</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
