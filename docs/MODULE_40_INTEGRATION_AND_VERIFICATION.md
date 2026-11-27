# Module 40 — Full-System Integration & Workflow Verification

## 1. Frontend-to-Backend API Mapping

| Frontend Module / Route | Backend Endpoint(s) | Status |
|---|---|---|
| `/login`, `/register` | `POST /auth/login`, `POST /auth/register-organization`, `GET /auth/me` | Mapped (`src/lib/api-client.ts`) |
| `/requests/new`, `/projects`, `/projects/[id]` | `POST /projects/requests`, `POST /projects/requests/:id/accept`, `GET /projects`, `GET /projects/:id` | Mapped |
| `/projects/assignments` | `POST /projects/:id/assignments`, `DELETE /projects/assignments/:id` | Mapped |
| `/drawings`, `/drawings/versions`, `/drawings/viewer` | `GET /drawings/project/:projectId`, `GET /drawings/:id/versions`, `POST /drawings`, `POST /drawings/:id/versions` | Mapped |
| `/reviews/submissions`, `/reviews/queue`, `/reviews/decisions` | `GET /reviews/submissions`, `POST /reviews/submissions`, `POST /reviews/submissions/:id/comments`, `POST /reviews/submissions/:id/decision` | Mapped |
| `/notifications`, `/communication` | `GET /notifications`, `PATCH /notifications/:id/read`, `GET /messages/:projectId`, `POST /messages` | Mapped |
| `/reports`, `/audit`, `/archive` | `GET /reports/summary`, `GET /reports/export.csv`, `GET /audit`, `GET /archive` | Mapped |
| Service Health | `GET /health` | Implemented & Verified |

> **Note:** When running in standalone UI mode without a live PostgreSQL instance, `src/lib/store.tsx` provides deterministic demo state (`src/lib/demo-data.ts`) while `src/lib/api-client.ts` targets `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

## 2. End-to-End Business Workflow Verification

1. **Client Project Request → Acceptance**: Client submits request → PM/Admin reviews and accepts → Project created with stable `PRJ-YYYY-NNN` code.
2. **Team Assignment → Drawing Upload**: PM assigns architect/engineer → Architect uploads drawing (`A-101`) and immutable version (`v1.0`) with SHA-256 checksum.
3. **Submission → Technical Review → Decision**: Architect submits `v1.0` → Reviewer adds version-bound pin comment → Reviewer recommends approval/revision → Approving Officer (distinct from submitter) issues formal decision → Approved version locked.
4. **Notification & Reporting**: Decision triggers notifications and append-only audit event; analytics summary and CSV export reflect updated counts.

## 3. Resolved Integration Defects

- Fixed `tsconfig.json` excluding `backend/` so `next build` no longer fails on NestJS decorator metadata.
- Fixed `backend/prisma7.config.ts` and `backend/prisma/schema.prisma` datasource URL configuration for Prisma v6.19.3 generation.
- Fixed `backend/package.json` `start:prod` entrypoint from `dist/main` to `dist/src/main`.
- Added `GET /health` endpoint and resilient `PrismaService` startup logging when database is disconnected.
