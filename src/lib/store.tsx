"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AppNotification,
  ApprovalDecision,
  AuditEvent,
  CommentCategory,
  DecisionOutcome,
  DesignSubmission,
  Discipline,
  DocumentSignature,
  Drawing,
  DrawingVersion,
  Milestone,
  Organization,
  OrganizationStatus,
  Project,
  ProjectMessage,
  ProjectRequest,
  ProjectTask,
  ReviewComment,
  SupportTicket,
  TaskStatus,
  TeamAssignment,
  User,
  UserRole,
} from "@/types/archflow";
import {
  DEMO_ASSIGNMENTS,
  DEMO_AUDIT_EVENTS,
  DEMO_COMMENTS,
  DEMO_DECISIONS,
  DEMO_DRAWINGS,
  DEMO_MESSAGES,
  DEMO_MILESTONES,
  DEMO_NOTIFICATIONS,
  DEMO_ORGANIZATIONS,
  DEMO_PROJECT_REQUESTS,
  DEMO_PROJECTS,
  DEMO_SIGNATURES,
  DEMO_SUBMISSIONS,
  DEMO_TASKS,
  DEMO_TICKETS,
  DEMO_USERS,
  DEMO_VERSIONS,
} from "./demo-data";

interface ArchFlowState {
  currentUser: User | null;
  organizations: Organization[];
  users: User[];
  requests: ProjectRequest[];
  projects: Project[];
  assignments: TeamAssignment[];
  drawings: Drawing[];
  versions: DrawingVersion[];
  submissions: DesignSubmission[];
  comments: ReviewComment[];
  decisions: ApprovalDecision[];
  signatures: DocumentSignature[];
  milestones: Milestone[];
  tasks: ProjectTask[];
  messages: ProjectMessage[];
  notifications: AppNotification[];
  auditEvents: AuditEvent[];
  tickets: SupportTicket[];
}

interface ArchFlowContextValue extends ArchFlowState {
  isHydrated: boolean;
  login: (email: string) => { ok: boolean; error?: string };
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  registerOrganization: (payload: {
    orgName: string;
    orgType: Organization["type"];
    licenseNumber: string;
    address: string;
    contactEmail: string;
    phone: string;
    adminName: string;
    adminEmail: string;
  }) => void;
  updateOrganizationStatus: (orgId: string, status: OrganizationStatus) => void;
  createProjectRequest: (req: Omit<ProjectRequest, "id" | "referenceCode" | "createdAt">) => ProjectRequest;
  acceptProjectRequest: (requestId: string) => void;
  assignTeamMember: (payload: {
    projectId: string;
    userId: string;
    roleLabel: string;
    discipline: Discipline | "Management" | "Document Control";
    allocationPercent: number;
  }) => void;
  removeTeamAssignment: (assignmentId: string) => void;
  uploadDrawingOrRevision: (payload: {
    projectId: string;
    drawingId?: string;
    drawingNumber: string;
    discipline: Discipline;
    title: string;
    description: string;
    folder: string;
    fileName: string;
    fileType: DrawingVersion["fileType"];
    fileSizeBytes: number;
    revisionNotes: string;
  }) => { ok: boolean; error?: string };
  createSubmission: (payload: {
    projectId: string;
    drawingId: string;
    versionId: string;
    description: string;
    dueDate: string;
    priority: DesignSubmission["priority"];
  }) => { ok: boolean; error?: string };
  addReviewComment: (payload: {
    submissionId: string;
    drawingId: string;
    versionId: string;
    category: CommentCategory;
    pageNumber: number;
    pinX: number;
    pinY: number;
    content: string;
  }) => void;
  resolveComment: (commentId: string) => void;
  submitReviewRecommendation: (
    submissionId: string,
    recommendation: "approve" | "request_revision" | "reject",
    notes: string
  ) => void;
  issueApprovalDecision: (payload: {
    submissionId: string;
    decision: DecisionOutcome;
    reason: string;
  }) => { ok: boolean; error?: string };
  signDocument: (signatureId: string) => { ok: boolean; error?: string };
  requestSignature: (payload: {
    projectId: string;
    drawingId: string;
    versionId: string;
    signatoryId: string;
  }) => void;
  createTask: (task: Omit<ProjectTask, "id">) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  createMilestone: (milestone: Omit<Milestone, "id">) => void;
  updateMilestoneStatus: (milestoneId: string, status: Milestone["status"]) => void;
  sendMessage: (projectId: string, content: string, attachmentName?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleArchiveDrawing: (drawingId: string, archived: boolean) => void;
  createSupportTicket: (ticket: Omit<SupportTicket, "id" | "referenceCode" | "createdAt" | "status">) => void;
  updateProfile: (updates: Partial<Pick<User, "name" | "phone" | "title" | "qualifications" | "licenseNumber">>) => void;
  getProjectProgress: (projectId: string) => number;
  resetDemoData: () => void;
}

const STORAGE_KEY = "archflow_state_v1";

function initialState(): ArchFlowState {
  return {
    currentUser: DEMO_USERS[0], // Default logged in as Super Admin for immediate exploration; login page switches freely
    organizations: DEMO_ORGANIZATIONS,
    users: DEMO_USERS,
    requests: DEMO_PROJECT_REQUESTS,
    projects: DEMO_PROJECTS,
    assignments: DEMO_ASSIGNMENTS,
    drawings: DEMO_DRAWINGS,
    versions: DEMO_VERSIONS,
    submissions: DEMO_SUBMISSIONS,
    comments: DEMO_COMMENTS,
    decisions: DEMO_DECISIONS,
    signatures: DEMO_SIGNATURES,
    milestones: DEMO_MILESTONES,
    tasks: DEMO_TASKS,
    messages: DEMO_MESSAGES,
    notifications: DEMO_NOTIFICATIONS,
    auditEvents: DEMO_AUDIT_EVENTS,
    tickets: DEMO_TICKETS,
  };
}

const ArchFlowContext = createContext<ArchFlowContextValue | null>(null);

export function ArchFlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ArchFlowState>(initialState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ArchFlowState;
        if (parsed && Array.isArray(parsed.projects)) {
          setState(parsed);
        }
      }
    } catch {
      // ignore corrupt storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, isHydrated]);

  const makeAudit = (
    actor: User | null,
    action: string,
    targetType: AuditEvent["targetType"],
    targetId: string,
    summary: string,
    projectId?: string,
    beforeValue?: string,
    afterValue?: string
  ): AuditEvent => ({
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorId: actor?.id ?? "SYSTEM",
    actorName: actor?.name ?? "System",
    actorRole: actor?.role ?? "super_admin",
    action,
    targetType,
    targetId,
    projectId,
    summary,
    beforeValue,
    afterValue,
    timestamp: new Date().toISOString(),
  });

  const login = useCallback((email: string) => {
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: "No account found matching that email address." };
    }
    if (found.status === "suspended") {
      return { ok: false, error: "This account has been suspended by an administrator." };
    }
    setState((prev) => ({ ...prev, currentUser: found }));
    return { ok: true };
  }, [state.users]);

  const loginAsRole = useCallback((role: UserRole) => {
    setState((prev) => {
      const found = prev.users.find((u) => u.role === role) ?? prev.users[0];
      return { ...prev, currentUser: found };
    });
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
  }, []);

  const registerOrganization = useCallback(
    (payload: {
      orgName: string;
      orgType: Organization["type"];
      licenseNumber: string;
      address: string;
      contactEmail: string;
      phone: string;
      adminName: string;
      adminEmail: string;
    }) => {
      const orgId = `ORG-${String(Date.now()).slice(-4)}`;
      const newOrg: Organization = {
        id: orgId,
        name: payload.orgName,
        type: payload.orgType,
        licenseNumber: payload.licenseNumber,
        address: payload.address,
        contactEmail: payload.contactEmail,
        phone: payload.phone,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      const initials = payload.adminName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const newUser: User = {
        id: `USR-${String(Date.now()).slice(-4)}`,
        name: payload.adminName,
        email: payload.adminEmail,
        role: "org_admin",
        organizationId: orgId,
        organizationName: payload.orgName,
        title: "Organization Administrator",
        phone: payload.phone,
        status: "active",
        avatarInitials: initials || "OA",
      };
      setState((prev) => ({
        ...prev,
        organizations: [newOrg, ...prev.organizations],
        users: [...prev.users, newUser],
        currentUser: newUser,
        auditEvents: [
          makeAudit(newUser, "REGISTER_ORGANIZATION", "organization", orgId, `Registered organization ${payload.orgName} (pending verification).`),
          ...prev.auditEvents,
        ],
      }));
    },
    []
  );

  const updateOrganizationStatus = useCallback((orgId: string, status: OrganizationStatus) => {
    setState((prev) => {
      const target = prev.organizations.find((o) => o.id === orgId);
      return {
        ...prev,
        organizations: prev.organizations.map((o) => (o.id === orgId ? { ...o, status } : o)),
        auditEvents: [
          makeAudit(
            prev.currentUser,
            "UPDATE_ORG_STATUS",
            "organization",
            orgId,
            `Changed organization ${target?.name ?? orgId} status to ${status}.`,
            undefined,
            target?.status,
            status
          ),
          ...prev.auditEvents,
        ],
      };
    });
  }, []);

  const createProjectRequest = useCallback(
    (req: Omit<ProjectRequest, "id" | "referenceCode" | "createdAt">) => {
      const id = `REQ-${String(Date.now()).slice(-4)}`;
      const referenceCode = `REQ-2026-${Math.floor(100 + Math.random() * 899)}`;
      const created: ProjectRequest = {
        ...req,
        id,
        referenceCode,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        requests: [created, ...prev.requests],
        auditEvents: [
          makeAudit(prev.currentUser, "CREATE_PROJECT_REQUEST", "project", id, `Created project request ${referenceCode}: ${req.title}.`),
          ...prev.auditEvents,
        ],
      }));
      return created;
    },
    []
  );

  const acceptProjectRequest = useCallback((requestId: string) => {
    setState((prev) => {
      const req = prev.requests.find((r) => r.id === requestId);
      if (!req) return prev;
      const projectId = `PRJ-2026-${String(prev.projects.length + 1).padStart(3, "0")}`;
      const newProject: Project = {
        id: projectId,
        name: req.title,
        clientId: req.clientId,
        clientName: req.clientName,
        organizationId: prev.currentUser?.organizationId ?? "ORG-001",
        category: req.buildingType,
        managerId: "USR-003",
        managerName: "Priya Nair",
        siteLocation: req.siteLocation,
        status: "planning",
        startDate: new Date().toISOString().slice(0, 10),
        targetDate: req.targetDate,
        description: req.description,
      };
      return {
        ...prev,
        requests: prev.requests.map((r) => (r.id === requestId ? { ...r, status: "accepted" } : r)),
        projects: [newProject, ...prev.projects],
        auditEvents: [
          makeAudit(prev.currentUser, "ACCEPT_PROJECT_REQUEST", "project", projectId, `Accepted request ${req.referenceCode} and created project ${projectId}.`, projectId),
          ...prev.auditEvents,
        ],
      };
    });
  }, []);

  const assignTeamMember = useCallback(
    (payload: {
      projectId: string;
      userId: string;
      roleLabel: string;
      discipline: Discipline | "Management" | "Document Control";
      allocationPercent: number;
    }) => {
      const id = `ASN-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        assignments: [
          ...prev.assignments,
          { ...payload, id, assignedAt: new Date().toISOString().slice(0, 10) },
        ],
        auditEvents: [
          makeAudit(prev.currentUser, "ASSIGN_TEAM_MEMBER", "project", payload.projectId, `Assigned ${payload.roleLabel} (${payload.discipline}) to ${payload.projectId}.`, payload.projectId),
          ...prev.auditEvents,
        ],
      }));
    },
    []
  );

  const removeTeamAssignment = useCallback((assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== assignmentId),
    }));
  }, []);

  const uploadDrawingOrRevision = useCallback(
    (payload: {
      projectId: string;
      drawingId?: string;
      drawingNumber: string;
      discipline: Discipline;
      title: string;
      description: string;
      folder: string;
      fileName: string;
      fileType: DrawingVersion["fileType"];
      fileSizeBytes: number;
      revisionNotes: string;
    }) => {
      // Enforce unique drawing number within project & discipline when creating a new drawing
      if (!payload.drawingId) {
        const duplicate = state.drawings.find(
          (d) =>
            d.projectId === payload.projectId &&
            d.discipline === payload.discipline &&
            d.drawingNumber.toLowerCase() === payload.drawingNumber.trim().toLowerCase()
        );
        if (duplicate) {
          return {
            ok: false,
            error: `Drawing number ${payload.drawingNumber} already exists in ${payload.discipline} for this project. Upload a new revision to that drawing instead.`,
          };
        }
      }

      const versionId = `VER-${Date.now()}`;
      const hash = `sha256:${Math.random().toString(16).slice(2, 14)}...${Math.random().toString(16).slice(2, 6)}`;

      setState((prev) => {
        const existingDrawing = payload.drawingId
          ? prev.drawings.find((d) => d.id === payload.drawingId)
          : undefined;
        const drawingId = existingDrawing ? existingDrawing.id : `DRW-${Date.now()}`;
        const priorVersions = prev.versions.filter((v) => v.drawingId === drawingId);
        const nextVersionNumber = `v${priorVersions.length + 1}.0`;

        const newVersion: DrawingVersion = {
          id: versionId,
          drawingId,
          versionNumber: nextVersionNumber,
          fileName: payload.fileName,
          fileType: payload.fileType,
          fileSizeBytes: payload.fileSizeBytes,
          uploadedById: prev.currentUser?.id ?? "USR-004",
          uploadedByName: prev.currentUser?.name ?? "Liam Chen",
          uploadedAt: new Date().toISOString(),
          revisionNotes: payload.revisionNotes,
          status: "draft",
          immutableHash: hash,
          locked: false,
        };

        // Mark prior draft/non-approved versions as superseded without ever overwriting them
        const updatedVersions = prev.versions.map((v) =>
          v.drawingId === drawingId && v.status !== "approved" && v.status !== "locked"
            ? { ...v, status: "superseded" as const, locked: true }
            : v
        );

        const updatedDrawings = existingDrawing
          ? prev.drawings.map((d) => (d.id === drawingId ? { ...d, currentVersionId: versionId } : d))
          : [
              {
                id: drawingId,
                projectId: payload.projectId,
                drawingNumber: payload.drawingNumber.trim().toUpperCase(),
                discipline: payload.discipline,
                title: payload.title,
                description: payload.description,
                folder: payload.folder,
                currentVersionId: versionId,
                archived: false,
              },
              ...prev.drawings,
            ];

        return {
          ...prev,
          drawings: updatedDrawings,
          versions: [newVersion, ...updatedVersions],
          auditEvents: [
            makeAudit(
              prev.currentUser,
              "UPLOAD_IMMUTABLE_VERSION",
              "version",
              versionId,
              `Stored immutable version ${nextVersionNumber} for ${payload.drawingNumber} (${payload.fileName}).`,
              payload.projectId,
              existingDrawing ? `v${priorVersions.length}.0` : "none",
              nextVersionNumber
            ),
            ...prev.auditEvents,
          ],
        };
      });

      return { ok: true };
    },
    [state.drawings]
  );

  const createSubmission = useCallback(
    (payload: {
      projectId: string;
      drawingId: string;
      versionId: string;
      description: string;
      dueDate: string;
      priority: DesignSubmission["priority"];
    }) => {
      const version = state.versions.find((v) => v.id === payload.versionId);
      const drawing = state.drawings.find((d) => d.id === payload.drawingId);
      if (!version || !drawing) {
        return { ok: false, error: "Selected drawing or version could not be found." };
      }

      const id = `SUB-${Date.now()}`;
      const referenceCode = `SUB-2026-${Math.floor(100 + Math.random() * 899)}`;

      setState((prev) => ({
        ...prev,
        submissions: [
          {
            id,
            referenceCode,
            projectId: payload.projectId,
            drawingId: payload.drawingId,
            versionId: payload.versionId,
            versionNumber: version.versionNumber,
            discipline: drawing.discipline,
            description: payload.description,
            submittedById: prev.currentUser?.id ?? "USR-004",
            submittedByName: prev.currentUser?.name ?? "Liam Chen",
            submittedAt: new Date().toISOString(),
            dueDate: payload.dueDate,
            priority: payload.priority,
            status: "submitted",
          },
          ...prev.submissions,
        ],
        versions: prev.versions.map((v) =>
          v.id === payload.versionId ? { ...v, status: "submitted" } : v
        ),
        auditEvents: [
          makeAudit(
            prev.currentUser,
            "CREATE_SUBMISSION",
            "submission",
            id,
            `Submitted ${drawing.drawingNumber} (${version.versionNumber}) for technical review as ${referenceCode}.`,
            payload.projectId
          ),
          ...prev.auditEvents,
        ],
      }));
      return { ok: true };
    },
    [state.drawings, state.versions]
  );

  const addReviewComment = useCallback(
    (payload: {
      submissionId: string;
      drawingId: string;
      versionId: string;
      category: CommentCategory;
      pageNumber: number;
      pinX: number;
      pinY: number;
      content: string;
    }) => {
      setState((prev) => {
        const version = prev.versions.find((v) => v.id === payload.versionId);
        const newComment: ReviewComment = {
          id: `CMT-${Date.now()}`,
          ...payload,
          versionNumber: version?.versionNumber ?? "v1.0",
          authorId: prev.currentUser?.id ?? "USR-006",
          authorName: prev.currentUser?.name ?? "Reviewer",
          authorRole: prev.currentUser?.role ?? "reviewer",
          resolved: false,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          comments: [newComment, ...prev.comments],
          auditEvents: [
            makeAudit(
              prev.currentUser,
              "ADD_REVIEW_COMMENT",
              "version",
              payload.versionId,
              `Added ${payload.category} comment on version ${newComment.versionNumber} (Page ${payload.pageNumber}).`
            ),
            ...prev.auditEvents,
          ],
        };
      });
    },
    []
  );

  const resolveComment = useCallback((commentId: string) => {
    setState((prev) => ({
      ...prev,
      comments: prev.comments.map((c) =>
        c.id === commentId
          ? { ...c, resolved: !c.resolved, resolvedByName: prev.currentUser?.name }
          : c
      ),
    }));
  }, []);

  const submitReviewRecommendation = useCallback(
    (submissionId: string, recommendation: "approve" | "request_revision" | "reject", notes: string) => {
      setState((prev) => {
        const nextStatus =
          recommendation === "approve"
            ? "recommended_approve"
            : recommendation === "request_revision"
            ? "recommended_revision"
            : "in_review";
        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId
              ? {
                  ...s,
                  status: nextStatus,
                  reviewerRecommendation: recommendation,
                  recommendationNotes: notes,
                  reviewerId: prev.currentUser?.id,
                }
              : s
          ),
          auditEvents: [
            makeAudit(
              prev.currentUser,
              "REVIEW_RECOMMENDATION",
              "submission",
              submissionId,
              `Recorded reviewer recommendation (${recommendation}) for submission ${submissionId}.`
            ),
            ...prev.auditEvents,
          ],
        };
      });
    },
    []
  );

  const issueApprovalDecision = useCallback(
    (payload: { submissionId: string; decision: DecisionOutcome; reason: string }) => {
      const sub = state.submissions.find((s) => s.id === payload.submissionId);
      if (!sub) return { ok: false, error: "Submission not found." };

      // Separation of duties check (Page 12)
      if (state.currentUser && sub.submittedById === state.currentUser.id) {
        return {
          ok: false,
          error: "Separation of duties violation: the submitter of a drawing version cannot formally approve or reject it.",
        };
      }

      const refNum = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
      setState((prev) => {
        const decisionRecord: ApprovalDecision = {
          id: `DEC-${Date.now()}`,
          submissionId: sub.id,
          drawingId: sub.drawingId,
          versionId: sub.versionId,
          versionNumber: sub.versionNumber,
          officerId: prev.currentUser?.id ?? "USR-007",
          officerName: prev.currentUser?.name ?? "Victoria Mercer",
          decision: payload.decision,
          reason: payload.reason,
          referenceNumber: refNum,
          decidedAt: new Date().toISOString(),
        };

        const nextSubStatus =
          payload.decision === "approved"
            ? "approved"
            : payload.decision === "rejected"
            ? "rejected"
            : payload.decision === "request_revision"
            ? "recommended_revision"
            : "returned";

        const nextVerStatus =
          payload.decision === "approved"
            ? "approved"
            : payload.decision === "request_revision"
            ? "revision_requested"
            : "submitted";

        return {
          ...prev,
          decisions: [decisionRecord, ...prev.decisions],
          submissions: prev.submissions.map((s) =>
            s.id === sub.id ? { ...s, status: nextSubStatus } : s
          ),
          versions: prev.versions.map((v) =>
            v.id === sub.versionId
              ? { ...v, status: nextVerStatus, locked: payload.decision === "approved" }
              : v
          ),
          auditEvents: [
            makeAudit(
              prev.currentUser,
              "FORMAL_APPROVAL_DECISION",
              "decision",
              decisionRecord.id,
              `Issued formal decision "${payload.decision}" (${refNum}) on ${sub.referenceCode} (${sub.versionNumber}).`,
              sub.projectId,
              sub.status,
              nextSubStatus
            ),
            ...prev.auditEvents,
          ],
        };
      });

      return { ok: true };
    },
    [state.currentUser, state.submissions]
  );

  const signDocument = useCallback(
    (signatureId: string) => {
      const sig = state.signatures.find((s) => s.id === signatureId);
      if (!sig) return { ok: false, error: "Signature record not found." };
      const verificationRef = `PKCS7-VRF-2026-${Math.floor(10000 + Math.random() * 89999)}`;
      setState((prev) => ({
        ...prev,
        signatures: prev.signatures.map((s) =>
          s.id === signatureId
            ? { ...s, status: "signed", verificationRef, signedAt: new Date().toISOString() }
            : s
        ),
        auditEvents: [
          makeAudit(
            prev.currentUser,
            "SIGN_DOCUMENT",
            "signature",
            signatureId,
            `Cryptographically signed ${sig.documentTitle} (Ref: ${verificationRef}).`,
            sig.projectId
          ),
          ...prev.auditEvents,
        ],
      }));
      return { ok: true };
    },
    [state.signatures]
  );

  const requestSignature = useCallback(
    (payload: { projectId: string; drawingId: string; versionId: string; signatoryId: string }) => {
      setState((prev) => {
        const drawing = prev.drawings.find((d) => d.id === payload.drawingId);
        const version = prev.versions.find((v) => v.id === payload.versionId);
        const signatory = prev.users.find((u) => u.id === payload.signatoryId);
        const newSig: DocumentSignature = {
          id: `SIG-${Date.now()}`,
          projectId: payload.projectId,
          drawingId: payload.drawingId,
          versionId: payload.versionId,
          versionNumber: version?.versionNumber ?? "v1.0",
          documentTitle: `${drawing?.title ?? "Drawing"} (${version?.versionNumber ?? "v1.0"})`,
          signatoryId: payload.signatoryId,
          signatoryName: signatory?.name ?? "Authorized Signatory",
          signatoryTitle: signatory?.title ?? "Approving Officer",
          status: "pending",
          signingProvider: "ArchFlow PKI Trust Service",
        };
        return {
          ...prev,
          signatures: [newSig, ...prev.signatures],
          auditEvents: [
            makeAudit(
              prev.currentUser,
              "REQUEST_SIGNATURE",
              "signature",
              newSig.id,
              `Requested verified digital signature from ${newSig.signatoryName} for ${newSig.documentTitle}.`,
              payload.projectId
            ),
            ...prev.auditEvents,
          ],
        };
      });
    },
    []
  );

  const createTask = useCallback((task: Omit<ProjectTask, "id">) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `TSK-${Date.now()}` }, ...prev.tasks],
    }));
  }, []);

  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
  }, []);

  const createMilestone = useCallback((milestone: Omit<Milestone, "id">) => {
    setState((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { ...milestone, id: `MLS-${Date.now()}` }],
    }));
  }, []);

  const updateMilestoneStatus = useCallback((milestoneId: string, status: Milestone["status"]) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              status,
              actualEnd: status === "completed" ? new Date().toISOString().slice(0, 10) : m.actualEnd,
            }
          : m
      ),
    }));
  }, []);

  const sendMessage = useCallback((projectId: string, content: string, attachmentName?: string) => {
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `MSG-${Date.now()}`,
          projectId,
          senderId: prev.currentUser?.id ?? "USR-001",
          senderName: prev.currentUser?.name ?? "User",
          senderRole: prev.currentUser?.role ?? "project_manager",
          content,
          attachmentName,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const toggleArchiveDrawing = useCallback((drawingId: string, archived: boolean) => {
    setState((prev) => {
      const target = prev.drawings.find((d) => d.id === drawingId);
      return {
        ...prev,
        drawings: prev.drawings.map((d) => (d.id === drawingId ? { ...d, archived } : d)),
        auditEvents: [
          makeAudit(
            prev.currentUser,
            archived ? "ARCHIVE_DOCUMENT" : "RESTORE_DOCUMENT",
            "archive",
            drawingId,
            `${archived ? "Archived" : "Restored"} drawing ${target?.drawingNumber ?? drawingId}.`,
            target?.projectId
          ),
          ...prev.auditEvents,
        ],
      };
    });
  }, []);

  const createSupportTicket = useCallback(
    (ticket: Omit<SupportTicket, "id" | "referenceCode" | "createdAt" | "status">) => {
      const id = `TKT-${Date.now()}`;
      const referenceCode = `SUP-2026-${Math.floor(100 + Math.random() * 899)}`;
      setState((prev) => ({
        ...prev,
        tickets: [
          {
            ...ticket,
            id,
            referenceCode,
            status: "open",
            createdAt: new Date().toISOString(),
          },
          ...prev.tickets,
        ],
      }));
    },
    []
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, "name" | "phone" | "title" | "qualifications" | "licenseNumber">>) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        const updatedUser = { ...prev.currentUser, ...updates };
        return {
          ...prev,
          currentUser: updatedUser,
          users: prev.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
        };
      });
    },
    []
  );

  const getProjectProgress = useCallback(
    (projectId: string) => {
      const projTasks = state.tasks.filter((t) => t.projectId === projectId);
      const projMilestones = state.milestones.filter((m) => m.projectId === projectId);
      const totalItems = projTasks.length + projMilestones.length;
      if (totalItems === 0) return 0;
      const doneTasks = projTasks.filter((t) => t.status === "completed").length;
      const doneMilestones = projMilestones.filter((m) => m.status === "completed").length;
      return Math.round(((doneTasks + doneMilestones) / totalItems) * 100);
    },
    [state.tasks, state.milestones]
  );

  const resetDemoData = useCallback(() => {
    const fresh = initialState();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <ArchFlowContext.Provider
      value={{
        ...state,
        isHydrated,
        login,
        loginAsRole,
        logout,
        registerOrganization,
        updateOrganizationStatus,
        createProjectRequest,
        acceptProjectRequest,
        assignTeamMember,
        removeTeamAssignment,
        uploadDrawingOrRevision,
        createSubmission,
        addReviewComment,
        resolveComment,
        submitReviewRecommendation,
        issueApprovalDecision,
        signDocument,
        requestSignature,
        createTask,
        updateTaskStatus,
        createMilestone,
        updateMilestoneStatus,
        sendMessage,
        markNotificationRead,
        markAllNotificationsRead,
        toggleArchiveDrawing,
        createSupportTicket,
        updateProfile,
        getProjectProgress,
        resetDemoData,
      }}
    >
      {children}
    </ArchFlowContext.Provider>
  );
}

export function useArchFlow() {
  const ctx = useContext(ArchFlowContext);
  if (!ctx) {
    throw new Error("useArchFlow must be used within an ArchFlowProvider");
  }
  return ctx;
}
