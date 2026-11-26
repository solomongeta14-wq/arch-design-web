import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Clock, Lock, FileText } from "lucide-react";

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const TONE_STYLES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  brand: "bg-[#17365D]/10 text-[#17365D] border-[#17365D]/20",
  success: "bg-green-50 text-[#15803D] border-green-200",
  warning: "bg-amber-50 text-[#D97706] border-amber-200",
  error: "bg-red-50 text-[#DC2626] border-red-200",
  info: "bg-sky-50 text-[#476B91] border-sky-200",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        TONE_STYLES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/**
 * Consistent status badge that never communicates status by color alone (includes icon + label).
 */
export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  if (
    ["approved", "verified", "completed", "signed", "accepted", "resolved", "active"].includes(normalized)
  ) {
    return (
      <Badge tone="success">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{status.replace(/_/g, " ")}</span>
      </Badge>
    );
  }

  if (
    ["under_review", "in_review", "in_progress", "submitted", "pending", "recommended_approve"].includes(
      normalized
    )
  ) {
    return (
      <Badge tone="info">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{status.replace(/_/g, " ")}</span>
      </Badge>
    );
  }

  if (["revision_requested", "recommended_revision", "returned", "warning", "high"].includes(normalized)) {
    return (
      <Badge tone="warning">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{status.replace(/_/g, " ")}</span>
      </Badge>
    );
  }

  if (["rejected", "suspended", "overdue", "blocked", "declined", "urgent"].includes(normalized)) {
    return (
      <Badge tone="error">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{status.replace(/_/g, " ")}</span>
      </Badge>
    );
  }

  if (["locked", "superseded", "archived"].includes(normalized)) {
    return (
      <Badge tone="neutral">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{status.replace(/_/g, " ")}</span>
      </Badge>
    );
  }

  return (
    <Badge tone="neutral">
      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="capitalize">{status.replace(/_/g, " ")}</span>
    </Badge>
  );
}
