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
exports.ReviewsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const auth_decorators_1 = require("../common/decorators/auth.decorators");
const auth_guards_1 = require("../common/guards/auth.guards");
const reviews_dto_1 = require("./reviews.dto");
const reviews_service_1 = require("./reviews.service");
let ReviewsController = class ReviewsController {
    reviewsService;
    constructor(reviewsService) {
        this.reviewsService = reviewsService;
    }
    createSubmission(user, dto) {
        return this.reviewsService.createSubmission(user, dto);
    }
    addComment(user, id, dto) {
        return this.reviewsService.addComment(user, id, dto);
    }
    recommend(user, id, dto) {
        return this.reviewsService.submitRecommendation(user, id, dto);
    }
    issueDecision(user, id, dto) {
        return this.reviewsService.issueDecision(user, id, dto);
    }
};
exports.ReviewsController = ReviewsController;
__decorate([
    (0, common_1.Post)("submissions"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.ARCHITECT_ENGINEER, client_1.UserRole.PROJECT_MANAGER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, reviews_dto_1.CreateSubmissionDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "createSubmission", null);
__decorate([
    (0, common_1.Post)("submissions/:id/comments"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.REVIEWER, client_1.UserRole.ARCHITECT_ENGINEER, client_1.UserRole.PROJECT_MANAGER, client_1.UserRole.APPROVING_OFFICER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, reviews_dto_1.AddReviewCommentDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "addComment", null);
__decorate([
    (0, common_1.Post)("submissions/:id/recommendation"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.REVIEWER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, reviews_dto_1.ReviewerRecommendationDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "recommend", null);
__decorate([
    (0, common_1.Post)("submissions/:id/decision"),
    (0, auth_decorators_1.Roles)(client_1.UserRole.APPROVING_OFFICER),
    __param(0, (0, auth_decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, reviews_dto_1.IssueDecisionDto]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "issueDecision", null);
exports.ReviewsController = ReviewsController = __decorate([
    (0, swagger_1.ApiTags)("Reviews & Approvals"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guards_1.SessionAuthGuard, auth_guards_1.RolesGuard),
    (0, common_1.Controller)("api/v1/reviews"),
    __metadata("design:paramtypes", [reviews_service_1.ReviewsService])
], ReviewsController);
//# sourceMappingURL=reviews.controller.js.map