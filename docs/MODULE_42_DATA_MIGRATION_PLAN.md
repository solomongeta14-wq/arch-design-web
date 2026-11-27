# Module 42 — Production Data Preparation & Migration Plan

## 1. Scope of Data to Migrate

- **Organizations & Users**: Verified organizations (`Organization`), active user accounts (`User`) with bcrypt password hashes and role assignments (`UserRole`). Sample/demo users (`demo-data.ts`) must **not** be imported into production.
- **Projects & Teams**: Active projects (`Project` with `PRJ-YYYY-NNN` IDs) and `TeamAssignment` records.
- **Drawings & Immutable Versions**: `Drawing` master records and all historical `DrawingVersion` records, preserving `versionNumber`, `checksumSha256`, `storagePath`, `locked` flag, and `uploadedAt`.
- **Reviews, Decisions & Audit Trail**: `DesignSubmission`, `ReviewComment` (bound to exact `versionId`), `ApprovalDecision`, `DocumentSignature`, and `AuditEvent`.

## 2. Pre-Migration Backup & Validation Rules

1. Take full pre-migration PostgreSQL backup:
   ```bash
   pg_dump -U archflow -h <host> -F c archflow_db > pre_migration_$(date +%F_%H%M).dump
   ```
2. Run migration on staging/non-production first (`npx prisma migrate deploy`).
3. Verify record counts, foreign-key integrity, SHA-256 file checksums against object storage, and organization isolation.

## 3. Rollback Procedure

1. Stop backend application instances.
2. Restore database from pre-migration dump:
   ```bash
   pg_restore -U archflow -h <host> -d archflow_db --clean pre_migration_YYYY-MM-DD_HHMM.dump
   ```
3. Restart previous application release container and verify `GET /health`.
