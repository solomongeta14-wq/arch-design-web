# Module 43 — Production Readiness & Release Management

## 1. Environment Separation & Secrets

- **Environments**: `development`, `staging`, `production` using separate PostgreSQL databases and object storage buckets.
- **Secrets**: `DATABASE_URL`, `SESSION_SECRET`, and storage credentials must be injected via environment variables / secret manager — **never** committed to Git (`.env*` is in `.gitignore`).

## 2. Production Readiness Checklist

| Item | Requirement | Status |
|---|---|---|
| Frontend Production Build | `npm run build` passes cleanly | Verified |
| Backend Production Build | `cd backend && npm run build` passes cleanly | Verified |
| Automated Unit & Guard Tests | `cd backend && npm test` & `node tests/rbac-and-rules.mjs` pass | Verified |
| Health Check Endpoint | `GET /health` returns service & DB status | Implemented |
| CORS & Validation | `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`) & `CORS_ORIGIN` configured | Implemented |
| HTTPS / TLS Termination | Terminate TLS at reverse proxy (Nginx / Caddy / Cloud LB) | Required on deployment host |
| Private File Storage | S3 / GCS / MinIO with short-lived signed URLs | Required on deployment host |
| CI/CD Pipeline | `.github/workflows/ci.yml` configured | Configured |

## 3. Rollback Plan

1. Revert deployment to previous tagged container image (`docker compose pull && docker compose up -d`).
2. If schema migration was applied, restore pre-release `pg_dump` backup.
3. Confirm `GET /health` returns `200 OK` with `database: "connected"`.
