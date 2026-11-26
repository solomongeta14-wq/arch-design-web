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
exports.DrawingsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const auth_decorators_1 = require("../common/decorators/auth.decorators");
const auth_guards_1 = require("../common/guards/auth.guards");
const drawings_dto_1 = require("./drawings.dto");
const drawings_service_1 = require("./drawings.service");
let DrawingsController = class DrawingsController {
    drawingsService;
    constructor(drawingsService) {
        this.drawingsService = drawingsService;
    }
    uploadVersion(user, dto) {
        return this.drawingsService.uploadImmutableVersion(user, dto);
    }
    listVersions(user, drawingId) {
        return this.drawingsService.listVersions(user, drawingId);
    }
};
exports.DrawingsController = DrawingsController;
__decorate([
    (0, common_1.Post)("versions"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ARCHITECT_ENGINEER, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.DOCUMENT_CONTROLLER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, drawings_dto_1.CreateDrawingVersionDto]),
    __metadata("design:returntype", void 0)
], DrawingsController.prototype, "uploadVersion", null);
__decorate([
    (0, common_1.Get)(":drawingId/versions"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("drawingId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DrawingsController.prototype, "listVersions", null);
exports.DrawingsController = DrawingsController = __decorate([
    (0, swagger_1.ApiTags)("Drawings & Immutable Versions"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guards_1.SessionAuthGuard, auth_guards_1.RolesGuard),
    (0, common_1.Controller)("api/v1/drawings"),
    __metadata("design:paramtypes", [drawings_service_1.DrawingsService])
], DrawingsController);
//# sourceMappingURL=drawings.controller.js.map