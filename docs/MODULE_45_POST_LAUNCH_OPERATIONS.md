# Module 45 — Post-Launch Monitoring, Maintenance & Improvement

## 1. Monitoring Indicators

- **API Availability & Health**: Poll `GET /health` every 60s; alert on non-200 response or `database: "disconnected"`.
- **Application Errors & Latency**: Track HTTP 5xx rates and response times via `LoggingInterceptor` and `HttpExceptionFilter`.
- **Database & Storage**: Monitor PostgreSQL connections, disk usage, and drawing file storage capacity.
- **Security & Audit Reviews**: Weekly review of `AuditEvent` logs for failed authorization attempts (`401`/`403`) and unusual cross-organization access attempts.

## 2. Incident Severity & Response SLAs

| Severity | Definition | Target Response |
|---|---|---|
| **SEV-1 (Critical)** | Full system outage or data-integrity / cross-org leak | 15 minutes |
| **SEV-2 (High)** | Core workflow (upload, review, approval) blocked | 1 hour |
| **SEV-3 (Medium)** | Non-critical UI or reporting defect with workaround | 1 business day |
| **SEV-4 (Low)** | Minor cosmetic or documentation enhancement | Next scheduled sprint |

## 3. Maintenance & Backup Verification

- **Daily**: Automated `pg_dump` backup.
- **Monthly**: Rehearsed backup restoration test on staging + dependency/security audit (`npm audit`).
- **Quarterly**: User access & role permission review across all organizations.
