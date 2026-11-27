# ArchFlow — Architecture & Engineering Design Approval System

A multi-organization architecture and engineering project workflow platform built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Key Features
- **8 Role-Based Workspaces**: Super Administrator, Organization Administrator, Project Manager, Architect / Engineer, Reviewer / Inspector, Approving Officer, Client, and Document Controller.
- **Role-Aware Collapsible Navigation**: Hides unauthorized routes and enforces route-level RBAC guards.
- **Project Lifecycle**: Multi-step project request wizard, searchable project register with CSV export, 9-tab project workspace, and team workload assignment.
- **Immutable Drawing & Version Control**: Unique drawing numbers per project & discipline, separate immutable version records with SHA-256 hashes, side-by-side version comparison, and non-destructive version restore.
- **Drawing Viewer & Version-Bound Review**: Interactive canvas with zoom, page navigation, and location-based comment pins bound strictly to the exact drawing version.
- **Formal Approval & Separation of Duties**: Submitter cannot approve their own submission; reviewer recommendations and formal approval decisions are recorded separately; approved versions are locked.
- **PKI Signature Tracking, Archive & Audit Trail**: Tamper-resistant append-only audit log, controlled document archive, analytics reports, milestones timeline, Kanban/List/Calendar tasks, project messaging, and support tickets.

## Getting Started
```bash
npm install
npm run dev
```

Open `http://localhost:3000` to view the public landing page, or `http://localhost:3000/dashboard` to explore the interactive demo workspace with the top-bar role switcher.

## Developer
- **Name**: Solomon Geta
- **Phone**: 0935528932
- **Email**: solomongeta14@gmail.com
