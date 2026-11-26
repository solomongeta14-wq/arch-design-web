import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(params: {
    actorId: string;
    action: string;
    targetType: string;
    targetId: string;
    projectId?: string;
    summary: string;
    beforeValue?: string;
    afterValue?: string;
  }) {
    return this.prisma.auditEvent.create({ data: params });
  }

  async findForOrganization(organizationId: string, projectId?: string) {
    return this.prisma.auditEvent.findMany({
      where: {
        actor: { organizationId },
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { timestamp: "desc" },
      take: 200,
    });
  }
}
