export type UserRole =
  | "super_admin"
  | "org_admin"
  | "project_manager"
  | "architect_engineer"
  | "reviewer"
  | "approving_officer"
  | "client"
  | "document_controller";

export type Discipline =
  | "Architectural"
  | "Structural"
  | "Electrical"
  | "Mechanical"
  | "Civil"
  | "Landscape";

export type OrganizationStatus = "pending" | "verified" | "suspended";

export interface Organization {
  id: string;
  name: string;
  type: "Architecture Firm" | "Engineering Consultancy" | "Client Enterprise" | "Regulatory Body";
  licenseNumber: string;
  address: string;
  contactEmail: string;
  phone: string;
  status: OrganizationStatus;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
  title: string;
  discipline?: Discipline;
  licenseNumber?: string;
  qualifications?: string;
  phone?: string;
  status: "active" | "invited" | "suspended";
  avatarInitials: string;
}

export type ProjectRequestStatus = "draft" | "submitted" | "accepted" | "rejected";

export interface ProjectRequest {
  id: string;
  referenceCode: string;
  title: string;
  clientId: string;
  clientName: string;
  buildingType: string;
  siteLocation: string;
  grossAreaSqm: number;
  disciplines: Discipline[];
  budgetUsd: number;
  targetDate: string;
  description: string;
  attachments: string[];
  status: ProjectRequestStatus;
  createdAt: string;
}

export type ProjectStatus =
  | "planning"
  | "in_progress"
  | "under_review"
  | "approved"
  | "handed_over"
  | "archived";

export interface Project {
  id: string; // e.g., PRJ-2026-001
  name: string;
  clientId: string;
  clientName: string;
  organizationId: string;
  category: string;
  managerId: string;
  managerName: string;
  siteLocation: string;
  status: ProjectStatus;
  startDate: string;
  targetDate: string;
  description: string;
}

export interface TeamAssignment {
  id: string;
  projectId: string;
  userId: string;
  roleLabel: string;
  discipline: Discipline | "Management" | "Document Control";
  assignedAt: string;
  allocationPercent: number;
}

export type DrawingVersionStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "revision_requested"
  | "approved"
  | "locked"
  | "superseded";

export interface DrawingVersion {
  id: string;
  drawingId: string;
  versionNumber: string; // e.g. v1.0, v2.0
  fileName: string;
  fileType: "PDF" | "DWG" | "DXF" | "PNG" | "JPG";
  fileSizeBytes: number;
  uploadedById: string;
  uploadedByName: string;
  uploadedAt: string;
  revisionNotes: string;
  status: DrawingVersionStatus;
  immutableHash: string;
  locked: boolean;
}

export interface Drawing {
  id: string;
  projectId: string;
  drawingNumber: string; // unique within project + discipline
  discipline: Discipline;
  title: string;
  description: string;
  folder: string;
  currentVersionId: string;
  archived: boolean;
}

export type SubmissionStatus =
  | "draft"
  | "submitted"
  | "in_review"
  | "recommended_approve"
  | "recommended_revision"
  | "approved"
  | "rejected"
  | "returned";

export interface DesignSubmission {
  id: string;
  referenceCode: string;
  projectId: string;
  drawingId: string;
  versionId: string;
  versionNumber: string;
  discipline: Discipline;
  description: string;
  submittedById: string;
  submittedByName: string;
  submittedAt: string;
  dueDate: string;
  priority: "normal" | "high" | "urgent";
  status: SubmissionStatus;
  reviewerId?: string;
  reviewerRecommendation?: "approve" | "request_revision" | "reject";
  recommendationNotes?: string;
}

export type CommentCategory =
  | "technical_issue"
  | "missing_information"
  | "correction"
  | "compliance_concern"
  | "observation";

export interface ReviewComment {
  id: string;
  submissionId: string;
  drawingId: string;
  versionId: string; // Strictly tied to exact version
  versionNumber: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  category: CommentCategory;
  pageNumber: number;
  pinX: number; // percentage 0-100
  pinY: number; // percentage 0-100
  content: string;
  evidenceFile?: string;
  resolved: boolean;
  resolvedByName?: string;
  createdAt: string;
}

export type DecisionOutcome = "approved" | "rejected" | "request_revision" | "returned";

export interface ApprovalDecision {
  id: string;
  submissionId: string;
  drawingId: string;
  versionId: string;
  versionNumber: string;
  officerId: string;
  officerName: string;
  decision: DecisionOutcome;
  reason: string;
  referenceNumber: string;
  decidedAt: string;
}

export interface DocumentSignature {
  id: string;
  projectId: string;
  drawingId: string;
  versionId: string;
  versionNumber: string;
  documentTitle: string;
  signatoryId: string;
  signatoryName: string;
  signatoryTitle: string;
  status: "pending" | "signed" | "declined";
  verificationRef?: string;
  signingProvider: string;
  signedAt?: string;
}

export type MilestoneStatus = "not_started" | "in_progress" | "completed" | "overdue";

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  ownerId: string;
  ownerName: string;
  plannedStart: string;
  plannedEnd: string;
  actualEnd?: string;
  status: MilestoneStatus;
  dependencyTitle?: string;
}

export type TaskStatus = "to_do" | "in_progress" | "under_review" | "blocked" | "completed";

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  status: TaskStatus;
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: string;
  subtasksTotal: number;
  subtasksDone: number;
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  attachmentName?: string;
  replyToId?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: "assignment" | "upload" | "submission" | "comment" | "decision" | "signature" | "due_date";
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: "organization" | "project" | "drawing" | "version" | "submission" | "decision" | "signature" | "settings" | "archive";
  targetId: string;
  projectId?: string;
  summary: string;
  beforeValue?: string;
  afterValue?: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  referenceCode: string;
  userId: string;
  userName: string;
  category: "Technical Issue" | "Access & Roles" | "Drawing Viewer" | "Billing & Org" | "General";
  priority: "low" | "medium" | "high";
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}
