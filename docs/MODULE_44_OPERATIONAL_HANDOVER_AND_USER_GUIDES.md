# Module 44 — Operational Handover, Training & User Guides

## 1. Quick Role-Based User Guides

- **Client (`/requests/new`, `/projects`, `/drawings`)**: Submit project requests, track project milestones, inspect approved drawings, and message the project team.
- **Architect / Engineer (`/drawings`, `/drawings/versions`, `/reviews/submissions`)**: Upload drawings with unique numbers per project & discipline, upload new revisions (`v2.0+`), submit designs for review, and address reviewer comments.
- **Reviewer / Inspector (`/reviews/queue`, `/drawings/viewer`)**: Open submitted drawing versions, place location-pinned comments bound to the exact version, and issue technical recommendations.
- **Approving Officer (`/reviews/decisions`)**: Review technical recommendations and issue formal `APPROVED`, `REQUEST_REVISION`, or `REJECTED` decisions (cannot approve own submissions).
- **Project Manager (`/projects`, `/projects/assignments`, `/planning/milestones`, `/planning/tasks`)**: Accept requests, assign team members, manage milestones and tasks.
- **Document Controller (`/archive`, `/reviews/signatures`)**: Maintain controlled document archive and track PKI signature status.
- **Administrators (`/dashboard`, `/audit`, `/settings`)**: Onboard organizations, manage user roles, review append-only audit logs, and configure system settings.

## 2. Administrator & Troubleshooting Guide

- **API Documentation**: Swagger UI is available at `http://localhost:4000/api/docs` when the backend is running.
- **Health Check**: `GET http://localhost:4000/health` reports service and PostgreSQL connectivity.
- **Common Issues**:
  - *Prisma client missing*: Run `cd backend && npx prisma generate --schema=prisma/schema.prisma`.
  - *Database disconnected*: Verify `DATABASE_URL` in `backend/.env` and ensure PostgreSQL is running.
- **Support Escalation**: Tier 1 (Org Admin / `/support` ticket) → Tier 2 (Platform Operations) → Tier 3 (Engineering Lead).
