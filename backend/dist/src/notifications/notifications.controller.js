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
exports.NotificationsController = exports.SendMessageDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const auth_decorators_1 = require("../common/decorators/auth.decorators");
const auth_guards_1 = require("../common/guards/auth.guards");
const prisma_service_1 = require("../prisma/prisma.service");
class SendMessageDto {
    content;
    attachmentName;
}
exports.SendMessageDto = SendMessageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendMessageDto.prototype, "content", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SendMessageDto.prototype, "attachmentName", void 0);
let NotificationsController = class NotificationsController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listMyNotifications(user) {
        return this.prisma.notification.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
        });
    }
    markRead(user, id) {
        return this.prisma.notification.updateMany({
            where: { id, userId: user.id },
            data: { read: true },
        });
    }
    listProjectMessages(projectId) {
        return this.prisma.projectMessage.findMany({
            where: { projectId },
            orderBy: { createdAt: "asc" },
        });
    }
    sendProjectMessage(user, projectId, dto) {
        return this.prisma.projectMessage.create({
            data: {
                projectId,
                senderId: user.id,
                content: dto.content,
                attachmentName: dto.attachmentName,
            },
        });
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Get)("notifications"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "listMyNotifications", null);
__decorate([
    (0, common_1.Patch)("notifications/:id/read"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "markRead", null);
__decorate([
    (0, common_1.Get)("projects/:projectId/messages"),
    __param(0, (0, common_1.Param)("projectId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "listProjectMessages", null);
__decorate([
    (0, common_1.Post)("projects/:projectId/messages"),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("projectId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, SendMessageDto]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "sendProjectMessage", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, swagger_1.ApiTags)("Notifications & Communication"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guards_1.SessionAuthGuard),
    (0, common_1.Controller)("api/v1"),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map