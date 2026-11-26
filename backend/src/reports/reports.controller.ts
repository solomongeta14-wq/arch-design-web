import { Controller, Get, Header, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser, CurrentUser, Roles } from "../common/decorators/auth.decorators";
import { RolesGuard, SessionAuthGuard } from "../common/guards/auth.guards";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("Reports & Analytics")
@ApiBearerAuth()
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(
  UserRole.SUPER_ADMIN,
  UserRole.ORG_ADMIN,
  UserRole.PROJECT_MANAGER,
  UserRole.APPROVING_OFFICER,
  UserRole.DOCUMENT_CONTROLLER
)
@Controller("api/v1/reports")
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("summary")
  async getSummary(@CurrentUser() user: AuthenticatedUser, @Query("from") from?: string) {
    const orgFilter = user.role === UserRole.SUPER_ADMIN ? {} : { organizationId: user.organizationId };
    const dateFilter = from ? { createdAt: { gte: new Date(from) } } : {};

    const [projects, decisions, versions] = await Promise.all([
      this.prisma.project.findMany({ where: { ...orgFilter, ...dateFilter }, include: { tasks: true, milestones: true } }),
      this.prisma.approvalDecision.findMany({ where: { officer: orgFilter } }),
      this.prisma.drawingVersion.count({ where: { drawing: { project: orgFilter } } }),
    ]);

    return {
      totalProjects: projects.length,
      totalVersions: versions,
      approvals: decisions.filter((d) => d.decision === "APPROVED").length,
      rejectionsOrRevisions: decisions.filter((d) => d.decision !== "APPROVED").length,
    };
  }

  @Get("export/csv")
  @Header("Content-Type", "text/csv")
  async exportCsv(@CurrentUser() user: AuthenticatedUser) {
    const orgFilter = user.role === UserRole.SUPER_ADMIN ? {} : { organizationId: user.organizationId };
    const projects = await this.prisma.project.findMany({ where: orgFilter });
    const rows = projects.map((p) => `${p.id},"${p.name}",${p.status},${p.targetDate.toISOString()}`);
    return ["Project ID,Name,Status,Target Date", ...rows].join("\n");
  }
}
