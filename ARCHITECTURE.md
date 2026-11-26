# ArchFlow — Architecture & Module Specification Blueprint

## 1. System Overview
ArchFlow is a multi-organization Architecture & Engineering Design Approval System. It manages the full project lifecycle from initial client request through team assignment, immutable drawing revisions, technical review, formal approval/rejection, cryptographic/verified signing, and controlled archiving.

## 2. Frontend & Backend Folder Structure
```text
src/
├── app/                          # Next.js App Router pages (30 modules)
│   ├── page.tsx                  # 01. Public Landing Page
│   ├── login/page.tsx            # 02. Login & Forgot Password
│   ├── register/page.tsx         # 03. Registration & Organization Setup
│   ├── dashboard/page.tsx        # 04–09. Role-Based Dashboards (router/switcher)
│   ├── requests/new/page.tsx     # 10. New Project Request Wizard
│   ├── projects/
│   │   ├── page.tsx              # 11. All Projects Register
│   │   ├── [id]/page.tsx         # 12. Project Details & Workspace (9 tabs)
│   │   └── assignments/page.tsx  # 13. Team Assignment & Workload
│   ├── drawings/
│   │   ├── page.tsx              # 14. Drawing Upload & Document Library
│   │   ├── viewer/page.tsx       # 15. Drawing Viewer & Annotation
│   │   └── versions/page.tsx     # 16. Immutable Drawing Version Control
│   ├── reviews/
│   │   ├── submissions/page.tsx  # 17. Design Submission
│   │   ├── queue/page.tsx        # 18. Review & Comment Findings
│   │   ├── decisions/page.tsx    # 19. Approval & Rejection
│   │   └── signatures/page.tsx   # 20. Document Signature
│   ├── planning/
│   │   ├── milestones/page.tsx   # 21. Milestones & Timeline (Gantt)
│   │   └── tasks/page.tsx        # 22. Task Management (Kanban/List/Calendar)
│   ├── communication/page.tsx    # 23. Project Communication
│   ├── notifications/page.tsx    # 24. Notification Center
│   ├── reports/page.tsx          # 25. Reports & Analytics
│   ├── archive/page.tsx          # 26. Document Archive
│   ├── audit/page.tsx            # 27. Audit Trail & Activity History
│   ├── profile/page.tsx          # 28. User Profile
│   ├── settings/page.tsx         # 29. System & Organization Settings
│   └── support/page.tsx          # 30. Help & Support
├── components/
│   ├── ui/                       # Reusable shadcn-style UI primitives
│   ├── layout/                   # AppShell, CollapsibleSidebar, TopBar
│   ├── dashboards/               # Role-specific dashboard views
│   └── modules/                  # Feature-specific interactive components
├── lib/
│   ├── rbac.ts                   # Role-permission matrix & route guards
│   ├── store.tsx                 # Isolated demo/mock reactive state + localStorage
│   ├── demo-data.ts              # Realistic A&E demo dataset (clearly isolated)
│   └── utils.ts                  # Formatting, classnames, helpers
└── types/
    └── archflow.ts               # Core TypeScript domain entities
```

## 3. Core Database Entities
- `Organization`: id, name, type, licenseNumber, status (`pending | verified | suspended`), address, contactEmail, createdAt
- `User`: id, name, email, role (8 roles), organizationId, discipline, licenseNumber, status, avatarInitials
- `ProjectRequest`: id, referenceCode, title, clientId, buildingType, siteLocation, disciplines[], budget, targetDate, status (`draft | submitted | accepted | rejected`)
- `Project`: id (`PRJ-2026-XXX`), name, clientName, organizationId, category, managerId, status, startDate, targetDate, progress (calculated from tasks & milestones)
- `TeamAssignment`: id, projectId, userId, role, discipline, assignedAt
- `Drawing`: id, projectId, drawingNumber (unique per project+discipline), discipline, title, description, currentVersionId, folder
- `DrawingVersion`: id, drawingId, versionNumber (`v1.0`, `v2.0`), fileName, fileType (`PDF | DWG | DXF | PNG`), fileSize, uploadedById, uploadedAt, revisionNotes, status (`draft | submitted | under_review | revision_requested | approved | locked | superseded`), immutableHash
- `DesignSubmission`: id, referenceCode, projectId, drawingId, versionId, discipline, description, submittedById, submittedAt, status
- `ReviewComment`: id, submissionId, drawingId, versionId (strictly bound to exact version), authorId, category (`technical_issue | missing_info | correction | compliance | observation`), pageNumber, pinX, pinY, content, resolved, createdAt
- `ApprovalDecision`: id, submissionId, versionId, officerId, decision (`approved | rejected | revision_requested | returned`), reason, referenceNumber, decidedAt
- `DocumentSignature`: id, documentId, versionId, signatoryId, status (`pending | signed | declined`), verificationRef, signedAt
- `Milestone` & `Task`: id, projectId, title, ownerId/assigneeId, status, priority, startDate, dueDate, dependencies[]
- `Message`, `Notification`, `AuditEvent`, `SupportTicket`

## 4. Role-Permission Matrix (8 Roles)
| Capability | Super Admin | Org Admin | PM | Architect/Eng | Reviewer | Approver | Client | Doc Controller |
|---|---|---|---|---|---|---|---|---|
| Verify/Suspend Orgs | Yes | No | No | No | No | No | No | No |
| Manage Users & Depts | Yes | Org | No | No | No | No | No | No |
| Submit Project Request | No | Yes | Yes | No | No | No | Yes | No |
| Assign Project Team | No | Yes | Yes | No | No | No | No | No |
| Upload Drawing / Revision | No | No | Yes | Yes | No | No | No | Yes |
| Submit for Review | No | No | Yes | Yes | No | No | No | No |
| Review & Recommend | No | No | No | No | Yes | No | No | No |
| Formal Approve / Reject | No | No | No | No | No | Yes | No | No |
| Sign Approved Docs | No | Yes | No | No | No | Yes | No | No |
| Archive & Restore | Yes | Yes | No | No | No | No | No | Yes |
| View Audit Trail | Yes | Org | Project | No | No | Yes | No | Yes |

## 5. Critical Business Rules & API Boundaries
- **Immutability**: Uploading a revision creates a new `DrawingVersion`; prior versions are never overwritten.
- **Version-Bound Reviews**: All `ReviewComment` and `ApprovalDecision` records reference `versionId` explicitly.
- **Separation of Duties**: A user who uploaded or submitted a version cannot approve it; reviewer recommendation and formal approval are distinct events.
- **Calculated Progress**: Project progress is computed dynamically from completed tasks & milestones.
- **Tamper-Resistant Audit**: `AuditEvent` records are append-only with no delete/edit UI.
