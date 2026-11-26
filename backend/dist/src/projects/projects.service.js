"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
let ProjectsService = class ProjectsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async createRequest(user, dto) {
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
    async acceptRequest(user, requestId) {
        const req = await this.prisma.projectRequest.findUnique({ where: { id: requestId } });
        if (!req)
            throw new common_1.NotFoundException("Project request not found.");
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
                    status: client_1.ProjectStatus.PLANNING,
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
    async listProjects(user) {
        const where = user.role === client_1.UserRole.SUPER_ADMIN
            ? {}
            : user.role === client_1.UserRole.CLIENT
                ? { clientId: user.id }
                : { organizationId: user.organizationId };
        const projects = await this.prisma.project.findMany({
            where,
            include: { tasks: true, milestones: true },
            orderBy: { createdAt: "desc" },
        });
        return projects.map((p) => {
            const total = p.tasks.length + p.milestones.length;
            const done = p.tasks.filter((t) => t.status === "COMPLETED").length +
                p.milestones.filter((m) => m.status === "COMPLETED").length;
            const calculatedProgress = total === 0 ? 0 : Math.round((done / total) * 100);
            return { ...p, calculatedProgress };
        });
    }
    async getProjectById(user, projectId) {
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
            include: { assignments: true, tasks: true, milestones: true },
        });
        if (!project)
            throw new common_1.NotFoundException("Project not found.");
        if (user.role !== client_1.UserRole.SUPER_ADMIN &&
            project.organizationId !== user.organizationId &&
            project.clientId !== user.id) {
            throw new common_1.ForbiddenException("Organization isolation: access denied to this project.");
        }
        return project;
    }
    async assignTeam(user, projectId, dto) {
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
    async createTask(user, projectId, dto) {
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
    async createMilestone(user, projectId, dto) {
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
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map