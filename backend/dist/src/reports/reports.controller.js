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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const auth_decorators_1 = require("../common/decorators/auth.decorators");
const auth_guards_1 = require("../common/guards/auth.guards");
const prisma_service_1 = require("../prisma/prisma.service");
let ReportsController = class ReportsController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary(user, from) {
        const orgFilter = user.role === client_1.UserRole.SUPER_ADMIN ? {} : { organizationId: user.organizationId };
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
    async exportCsv(user) {
        const orgFilter = user.role === client_1.UserRole.SUPER_ADMIN ? {} : { organizationId: user.organizationId };
        const projects = await this.prisma.project.findMany({ where: orgFilter });
        const rows = projects.map((p) => `${p.id},"${p.name}",${p.status},${p.targetDate.toISOString()}`);
        return ["Project ID,Name,Status,Target Date", ...rows].join("\n");
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)("summary"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)("from")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getSummary", null);
__decorate([
    (0, common_1.Get)("export/csv"),
    (0, common_1.Header)("Content-Type", "text/csv"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportCsv", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)("Reports & Analytics"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guards_1.SessionAuthGuard, auth_guards_1.RolesGuard),
    (0, auth_decorators_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.APPROVING_OFFICER, client_1.UserRole.DOCUMENT_CONTROLLER),
    (0, common_1.Controller)("api/v1/reports"),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map