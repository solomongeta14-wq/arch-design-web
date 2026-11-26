# ArchFlow Backend Architecture (Module 31)

## 1. Stack & Conventions
- **Framework**: NestJS 11 + TypeScript (strict mode)
- **Database & ORM**: PostgreSQL + Prisma 6
- **API Style**: REST under `/api/v1/*`, OpenAPI/Swagger at `/api/docs`
- **Validation**: `class-validator` + global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`)
- **Error Handling**: Centralized `HttpExceptionFilter` returning `{ statusCode, error, message, timestamp, path }`
- **Logging**: Structured `LoggingInterceptor` for request method, path, status, and latency

## 2. Modular Folder Structure
```text
backend/
├── prisma/
│   ├── schema.prisma          # Relational ER model (Module 32)
│   └── seed.ts                # Realistic A&E seed data
├── src/
│   ├── common/
│   │   ├── filters/           # HttpExceptionFilter
│   │   ├── interceptors/      # LoggingInterceptor
│   │   ├── decorators/        # @Roles(), @CurrentUser()
│   │   └── guards/            # SessionAuthGuard, RolesGuard
│   ├── prisma/                # PrismaService & PrismaModule
│   ├── auth/                  # Module 33: Register, Login, Logout, Reset, Sessions
│   ├── projects/              # Module 34: Requests, Projects, Teams, Tasks, Milestones
│   ├── drawings/              # Module 35: Private storage, SHA-256 checksum, immutable versions
│   ├── reviews/               # Module 36: Submissions, version-bound comments, decisions, signatures
│   ├── notifications/         # Module 37: In-app notifications & project messages
│   ├── reports/               # Module 38: Analytics, progress calculations, CSV/PDF export
│   └── audit/                 # Append-only audit log service
└── test/                      # Unit & integration specs
```

## 3. Frontend-to-Backend Service Mapping
- Auth & Onboarding (`/login`, `/register`) -> `AuthController` (`/api/v1/auth/*`)
- Project Requests & Workspace (`/requests/new`, `/projects/*`) -> `ProjectsController` (`/api/v1/projects/*`)
- Drawing Library, Viewer & Versions (`/drawings/*`) -> `DrawingsController` (`/api/v1/drawings/*`)
- Submissions, Review Queue, Decisions & Signatures (`/reviews/*`) -> `ReviewsController` (`/api/v1/reviews/*`)
- Notifications & Messages (`/notifications`, `/communication`) -> `NotificationsController` (`/api/v1/notifications/*`, `/api/v1/messages/*`)
- Reports, Archive & Audit (`/reports`, `/archive`, `/audit`) -> `ReportsController` & `AuditController`
