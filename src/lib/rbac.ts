import { UserRole } from "@/types/archflow";

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
  super_admin: {
    id: "super_admin",
    label: "Super Administrator",
    shortLabel: "Super Admin",
    description: "Platform-wide configuration, organizations, accounts, security and audit oversight.",
    badgeColor: "bg-[#17365D] text-white",
  },
  org_admin: {
    id: "org_admin",
    label: "Organization Administrator",
    shortLabel: "Org Admin",
    description: "Manages firm users, departments, projects and organization settings.",
    badgeColor: "bg-[#476B91] text-white",
  },
  project_manager: {
    id: "project_manager",
    label: "Project Manager",
    shortLabel: "Project Manager",
    description: "Plans projects, assigns team members, manages tasks, deadlines and milestones.",
    badgeColor: "bg-sky-700 text-white",
  },
  architect_engineer: {
    id: "architect_engineer",
    label: "Architect / Engineer",
    shortLabel: "Architect / Eng",
    description: "Prepares design work, uploads drawings, responds to comments and submits revisions.",
    badgeColor: "bg-indigo-700 text-white",
  },
  reviewer: {
    id: "reviewer",
    label: "Reviewer / Inspector",
    shortLabel: "Reviewer",
    description: "Examines submitted versions, records comments and makes review recommendations.",
    badgeColor: "bg-amber-700 text-white",
  },
  approving_officer: {
    id: "approving_officer",
    label: "Approving Officer",
    shortLabel: "Approver",
    description: "Makes formal approval, rejection or return decisions within delegated authority.",
    badgeColor: "bg-emerald-700 text-white",
  },
  client: {
    id: "client",
    label: "Client",
    shortLabel: "Client",
    description: "Requests projects, views permitted progress, responds to queries and downloads authorized files.",
    badgeColor: "bg-slate-700 text-white",
  },
  document_controller: {
    id: "document_controller",
    label: "Document Controller",
    shortLabel: "Doc Controller",
    description: "Maintains document registers, naming, archive and controlled document distribution.",
    badgeColor: "bg-teal-700 text-white",
  },
};

export interface NavItem {
  label: string;
  href: string;
  iconName: string;
  roles: UserRole[];
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

const ALL_ROLES: UserRole[] = [
  "super_admin",
  "org_admin",
  "project_manager",
  "architect_engineer",
  "reviewer",
  "approving_officer",
  "client",
  "document_controller",
];

const INTERNAL_STAFF: UserRole[] = [
  "super_admin",
  "org_admin",
  "project_manager",
  "architect_engineer",
  "reviewer",
  "approving_officer",
  "document_controller",
];

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    group: "Workspace",
    items: [
      { label: "Dashboard", href: "/dashboard", iconName: "LayoutDashboard", roles: ALL_ROLES },
      { label: "Notifications", href: "/notifications", iconName: "Bell", roles: ALL_ROLES },
    ],
  },
  {
    group: "Projects",
    items: [
      {
        label: "New Request",
        href: "/requests/new",
        iconName: "FilePlus2",
        roles: ["client", "org_admin", "project_manager", "super_admin"],
      },
      { label: "All Projects", href: "/projects", iconName: "FolderKanban", roles: ALL_ROLES },
      {
        label: "Team Assignments",
        href: "/projects/assignments",
        iconName: "Users",
        roles: ["super_admin", "org_admin", "project_manager"],
      },
    ],
  },
  {
    group: "Design & Documents",
    items: [
      {
        label: "Drawing Library",
        href: "/drawings",
        iconName: "Layers",
        roles: ALL_ROLES,
      },
      {
        label: "Drawing Viewer",
        href: "/drawings/viewer",
        iconName: "ScanEye",
        roles: INTERNAL_STAFF,
      },
      {
        label: "Version History",
        href: "/drawings/versions",
        iconName: "GitBranch",
        roles: INTERNAL_STAFF,
      },
      {
        label: "Document Archive",
        href: "/archive",
        iconName: "Archive",
        roles: ["super_admin", "org_admin", "project_manager", "approving_officer", "document_controller", "client"],
      },
    ],
  },
  {
    group: "Review & Approval",
    items: [
      {
        label: "Submissions",
        href: "/reviews/submissions",
        iconName: "Send",
        roles: ["super_admin", "org_admin", "project_manager", "architect_engineer", "reviewer", "approving_officer", "document_controller"],
      },
      {
        label: "Review Queue",
        href: "/reviews/queue",
        iconName: "ClipboardCheck",
        roles: ["super_admin", "org_admin", "project_manager", "architect_engineer", "reviewer", "approving_officer"],
      },
      {
        label: "Approval Decisions",
        href: "/reviews/decisions",
        iconName: "ShieldCheck",
        roles: ["super_admin", "org_admin", "project_manager", "reviewer", "approving_officer"],
      },
      {
        label: "Document Signatures",
        href: "/reviews/signatures",
        iconName: "FileSignature",
        roles: ["super_admin", "org_admin", "approving_officer", "document_controller", "client"],
      },
    ],
  },
  {
    group: "Planning",
    items: [
      {
        label: "Milestones & Timeline",
        href: "/planning/milestones",
        iconName: "CalendarRange",
        roles: ALL_ROLES,
      },
      {
        label: "Tasks",
        href: "/planning/tasks",
        iconName: "CheckSquare",
        roles: INTERNAL_STAFF,
      },
    ],
  },
  {
    group: "Collaboration",
    items: [
      { label: "Project Messages", href: "/communication", iconName: "MessageSquare", roles: ALL_ROLES },
    ],
  },
  {
    group: "Insights",
    items: [
      {
        label: "Reports & Analytics",
        href: "/reports",
        iconName: "BarChart3",
        roles: ["super_admin", "org_admin", "project_manager", "approving_officer", "document_controller"],
      },
      {
        label: "Audit Trail",
        href: "/audit",
        iconName: "ScrollText",
        roles: ["super_admin", "org_admin", "project_manager", "approving_officer", "document_controller"],
      },
    ],
  },
  {
    group: "Administration & Account",
    items: [
      {
        label: "System Settings",
        href: "/settings",
        iconName: "Settings",
        roles: ["super_admin", "org_admin"],
      },
      { label: "My Profile", href: "/profile", iconName: "UserCircle", roles: ALL_ROLES },
      { label: "Help & Support", href: "/support", iconName: "LifeBuoy", roles: ALL_ROLES },
    ],
  },
];

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith("/projects/") && pathname !== "/projects/assignments") {
    return true; // Project detail workspace is scoped by project membership
  }
  for (const group of NAVIGATION_GROUPS) {
    for (const item of group.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return item.roles.includes(role);
      }
    }
  }
  return true;
}

export const PERMISSIONS = {
  canVerifyOrganizations: (role: UserRole) => role === "super_admin",
  canManageOrgUsers: (role: UserRole) => role === "super_admin" || role === "org_admin",
  canAssignTeams: (role: UserRole) => role === "super_admin" || role === "org_admin" || role === "project_manager",
  canUploadDrawing: (role: UserRole) =>
    role === "architect_engineer" || role === "project_manager" || role === "document_controller",
  canSubmitForReview: (role: UserRole) =>
    role === "architect_engineer" || role === "project_manager",
  canReviewAndRecommend: (role: UserRole) => role === "reviewer",
  canApproveOrReject: (role: UserRole) => role === "approving_officer",
  canSignDocuments: (role: UserRole) => role === "approving_officer" || role === "org_admin",
  canArchiveOrRestore: (role: UserRole) =>
    role === "super_admin" || role === "org_admin" || role === "document_controller",
  canCreateProjectRequest: (role: UserRole) =>
    role === "client" || role === "org_admin" || role === "project_manager" || role === "super_admin",
};
