# Module 41 — End-to-End Business Acceptance & User Acceptance Testing (UAT)

## 1. Role-Based UAT Matrix

| Role | Positive Scenarios | Negative Scenarios |
|---|---|---|
| **Client** | Submit project request, view own project status, view approved drawings | Blocked from internal review queue, blocked from other organizations' projects |
| **Architect / Engineer** | Upload drawing, upload new revision (`v2.0`), submit for review, respond to comments | Blocked from approving own submission (Separation of Duties), blocked from overwriting locked `v1.0` |
| **Reviewer / Inspector** | Open drawing viewer, place version-bound pin comments, submit recommendation | Blocked from issuing formal `APPROVED`/`REJECTED` decision, blocked from commenting on mismatched `versionId` |
| **Approving Officer** | Review submission & reviewer recommendation, issue formal `APPROVED` or `REQUEST_REVISION` decision | Blocked from self-approving own submission (`ForbiddenException`), blocked from editing historical decisions |
| **Project Manager** | Accept project requests, assign team members, manage milestones & tasks | Blocked from cross-organization access |
| **Document Controller** | Manage controlled archive, verify PKI signature status | Blocked from altering locked drawing checksums |
| **Org Admin / Super Admin** | Verify organization onboarding, manage users, inspect audit logs | Unauthenticated / expired session rejected (`401 Unauthorized`) |

## 2. Automated Verification Evidence

- **Backend Unit Tests (`backend/npm test`)**:
  - `src/reviews/reviews.service.spec.ts`: Verifies separation of duties (blocks submitter self-approval) and version-bound comment enforcement (rejects mismatched `versionId`).
  - `src/common/guards/auth.guards.spec.ts`: Verifies role-based guard enforcement.
- **Frontend Route & Business Rule Check (`tests/rbac-and-rules.mjs`)**:
  - Verifies all 25 App Router pages exist and critical guards (separation of duties, unique drawing number per project & discipline) are present.

## 3. Acceptance Criteria Sign-off Template

- Critical & High-severity defects resolved: **Pending formal Product Owner UAT execution on live DB**
- Product Owner / Client Representative Sign-off: `______________________` Date: `__________`
