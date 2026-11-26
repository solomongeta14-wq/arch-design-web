import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ProjectStatus, UserRole } from "@prisma/client";
import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { AssignTeamDto, CreateMilestoneDto, CreateProjectRequestDto, CreateTaskDto } from "./projects.dto";

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async createRequest(user: AuthenticatedUser, dto: CreateProjectRequestDto) {
    const referenceCode = `REQ-2026-${Math.floor(100 + Math.random() * 899)}`;
    const req = await this.prisma.projectRequest.create({
      data: {
        referenceCode,
        title: dto.title,
        clientId: user.id,
        buildingType: dto.buildingType,
        siteLocation: dto.siteLocation,
        grossAreaSqm: dto.grossAreaSqm,
        disciplines: dto.disciplines,
        budgetUsd: dto.budgetUsd,
        targetDate: new Date(dto.targetDate),
        description: dto.description,
      },
    });
    await this.audit.record({
      actorId: user.id,
      action: "CREATE_PROJECT_REQUEST",
      targetType: "project_request",
      targetId: req.id,
      summary: `Created project request ${referenceCode}.`,
    });
    return req;
  }

  async acceptRequest(user: AuthenticatedUser, requestId: string) {
    const req = await this.prisma.projectRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException("Project request not found.");

    const count = await this.prisma.project.count();
    const projectId = `PRJ-2026-${String(count + 1).padStart(3, "0")}`;

    const project = await this.prisma.$transaction(async (tx) => {
      await tx.projectRequest.update({ where: { id: requestId }, data: { status: "ACCEPTED" } });
      return tx.project.create({
        data: {
          id: projectId,
          name: req.title,
          clientId: req.clientId,
          organizationId: user.organizationId,
          category: req.buildingType,
          managerId: user.id,
          siteLocation: req.siteLocation,
          status: ProjectStatus.PLANNING,
          startDate: new Date(),
          targetDate: req.targetDate,
          description: req.description,
        },
      });
    });

    await this.audit.record({
      actorId: user.id,
      action: "ACCEPT_PROJECT_REQUEST",
      targetType: "project",
      targetId: project.id,
      projectId: project.id,
      summary: `Accepted request ${req.referenceCode} -> created project ${project.id}.`,
    });
    return project;
  }

  async listProjects(user: AuthenticatedUser) {
    const where =
      user.role === UserRole.SUPER_ADMIN
        ? {}
        : user.role === UserRole.CLIENT
        ? { clientId: user.id }
        : { organizationId: user.organizationId };

    const projects = await this.prisma.project.findMany({
      where,
      include: { tasks: true, milestones: true },
      orderBy: { createdAt: "desc" },
    });

    return projects.map((p) => {
      const total = p.tasks.length + p.milestones.length;
      const done =
        p.tasks.filter((t) => t.status === "COMPLETED").length +
        p.milestones.filter((m) => m.status === "COMPLETED").length;
      const calculatedProgress = total === 0 ? 0 : Math.round((done / total) * 100);
      return { ...p, calculatedProgress };
    });
  }

  async getProjectById(user: AuthenticatedUser, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { assignments: true, tasks: true, milestones: true },
    });
    if (!project) throw new NotFoundException("Project not found.");

    if (
      user.role !== UserRole.SUPER_ADMIN &&
      project.organizationId !== user.organizationId &&
      project.clientId !== user.id
    ) {
      throw new ForbiddenException("Organization isolation: access denied to this project.");
    }
    return project;
  }

  async assignTeam(user: AuthenticatedUser, projectId: string, dto: AssignTeamDto) {
    await this.getProjectById(user, projectId);
    const assignment = await this.prisma.teamAssignment.upsert({
      where: { projectId_userId: { projectId, userId: dto.userId } },
      update: {
        roleLabel: dto.roleLabel,
        discipline: dto.discipline,
        allocationPercent: dto.allocationPercent,
      },
      create: {
        projectId,
        userId: dto.userId,
        roleLabel: dto.roleLabel,
        discipline: dto.discipline,
        allocationPercent: dto.allocationPercent,
      },
    });
    await this.audit.record({
      actorId: user.id,
      action: "ASSIGN_TEAM_MEMBER",
      targetType: "project",
      targetId: projectId,
      projectId,
      summary: `Assigned user ${dto.userId} as ${dto.roleLabel}.`,
    });
    return assignment;
  }

  async createTask(user: AuthenticatedUser, projectId: string, dto: CreateTaskDto) {
    await this.getProjectById(user, projectId);
    return this.prisma.projectTask.create({
      data: {
        projectId,
        title: dto.title,
        description: dto.description ?? "",
        assigneeId: dto.assigneeId,
        priority: dto.priority,
        dueDate: new Date(dto.dueDate),
      },
    });
  }

  async createMilestone(user: AuthenticatedUser, projectId: string, dto: CreateMilestoneDto) {
    await this.getProjectById(user, projectId);
    return this.prisma.milestone.create({
      data: {
        projectId,
        title: dto.title,
        ownerId: dto.ownerId,
        plannedStart: new Date(dto.plannedStart),
        plannedEnd: new Date(dto.plannedEnd),
      },
    });
  }
}
