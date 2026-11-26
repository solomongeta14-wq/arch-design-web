import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuditModule } from "./audit/audit.module";
import { AuthModule } from "./auth/auth.module";
import { ProjectsModule } from "./projects/projects.module";
import { DrawingsModule } from "./drawings/drawings.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { ReportsModule } from "./reports/reports.module";

@Module({
  imports: [
    PrismaModule,
    AuditModule,
    AuthModule,
    ProjectsModule,
    DrawingsModule,
    ReviewsModule,
    NotificationsModule,
    ReportsModule,
  ],
})
export class AppModule {}
