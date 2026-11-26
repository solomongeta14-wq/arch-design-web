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
exports.ProjectsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const auth_decorators_1 = require("../common/decorators/auth.decorators");
const auth_guards_1 = require("../common/guards/auth.guards");
const projects_dto_1 = require("./projects.dto");
const projects_service_1 = require("./projects.service");
let ProjectsController = class ProjectsController {
    projectsService;
    constructor(projectsService) {
        this.projectsService = projectsService;
    }
    createRequest(user, dto) {
        return this.projectsService.createRequest(user, dto);
    }
    acceptRequest(user, id) {
        return this.projectsService.acceptRequest(user, id);
    }
    listProjects(user) {
        return this.projectsService.listProjects(user);
    }
    getProject(user, id) {
        return this.projectsService.getProjectById(user, id);
    }
    assignTeam(user, id, dto) {
        return this.projectsService.assignTeam(user, id, dto);
    }
    createTask(user, id, dto) {
        return this.projectsService.createTask(user, id, dto);
    }
    createMilestone(user, id, dto) {
        return this.projectsService.createMilestone(user, id, dto);
    }
};
exports.ProjectsController = ProjectsController;
__decorate([
    (0, common_1.Post)("requests"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.CLIENT, client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.SUPER_ADMIN),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, projects_dto_1.CreateProjectRequestDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "createRequest", null);
__decorate([
    (0, common_1.Post)("requests/:id/accept"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.SUPER_ADMIN),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "acceptRequest", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "listProjects", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "getProject", null);
__decorate([
    (0, common_1.Post)(":id/assignments"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.SUPER_ADMIN),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, projects_dto_1.AssignTeamDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "assignTeam", null);
__decorate([
    (0, common_1.Post)(":id/tasks"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.ARCHITECT_ENGINEER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, projects_dto_1.CreateTaskDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "createTask", null);
__decorate([
    (0, common_1.Post)(":id/milestones"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ORG_ADMIN, client_1.UserRole.PROJECT_MANAGER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, projects_dto_1.CreateMilestoneDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "createMilestone", null);
exports.ProjectsController = ProjectsController = __decorate([
    (0, swagger_1.ApiTags)("Projects"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guards_1.SessionAuthGuard, auth_guards_1.RolesGuard),
    (0, common_1.Controller)("api/v1/projects"),
    __metadata("design:paramtypes", [projects_service_1.ProjectsService])
], ProjectsController);
//# sourceMappingURL=projects.controller.js.map