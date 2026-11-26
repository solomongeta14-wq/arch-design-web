# ArchFlow Production Deployment & Backup Guide (Module 39)

## 1. Local & Containerized Startup
```bash
docker compose up -d --build
cd backend
npx prisma migrate deploy
npx prisma db seed
```

## 2. Database Backup & Recovery
- **Daily Automated Backup**:
  ```bash
  pg_dump -U archflow -h localhost -F c archflow_db > archflow_backup_$(date +%F).dump
  ```
- **Restore Procedure**:
  ```bash
  pg_restore -U archflow -h localhost -d archflow_db --clean archflow_backup_YYYY-MM-DD.dump
  ```

## 3. Security Checklist
- Terminate TLS/HTTPS at reverse proxy (Nginx / Caddy / Cloud Load Balancer).
- Store drawing files in private object storage (S3/GCS/MinIO) with signed, short-lived URLs.
- Rotate `SESSION_SECRET` and enforce `SESSION_TTL_HOURS=24`.
