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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
let ReviewsService = class ReviewsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async createSubmission(user, dto) {
        const version = await this.prisma.drawingVersion.findUnique({
            where: { id: dto.versionId },
            include: { drawing: true },
        });
        if (!version || version.drawingId !== dto.drawingId) {
            throw new common_1.NotFoundException("Drawing version not found.");
        }
        const referenceCode = `SUB-2026-${Math.floor(100 + Math.random() * 899)}`;
        const submission = await this.prisma.$transaction(async (tx) => {
            await tx.drawingVersion.update({
                where: { id: dto.versionId },
                data: { status: client_1.DrawingVersionStatus.SUBMITTED },
            });
            return tx.designSubmission.create({
                data: {
                    referenceCode,
                    projectId: dto.projectId,
                    drawingId: dto.drawingId,
                    versionId: dto.versionId,
                    discipline: version.drawing.discipline,
                    description: dto.description,
                    submittedById: user.id,
                    dueDate: new Date(dto.dueDate),
                    priority: dto.priority ?? "NORMAL",
                },
            });
        });
        await this.audit.record({
            actorId: user.id,
            action: "CREATE_SUBMISSION",
            targetType: "submission",
            targetId: submission.id,
            projectId: dto.projectId,
            summary: `Submitted ${version.drawing.drawingNumber} (${version.versionNumber}) as ${referenceCode}.`,
        });
        return submission;
    }
    async addComment(user, submissionId, dto) {
        const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
        if (!sub)
            throw new common_1.NotFoundException("Submission not found.");
        if (sub.versionId !== dto.versionId) {
            throw new common_1.ForbiddenException("Comments must reference the exact submitted drawing version.");
        }
        const comment = await this.prisma.reviewComment.create({
            data: {
                submissionId,
                versionId: dto.versionId,
                authorId: user.id,
                category: dto.category,
                pageNumber: dto.pageNumber ?? 1,
                pinX: dto.pinX,
                pinY: dto.pinY,
                content: dto.content,
            },
        });
        await this.audit.record({
            actorId: user.id,
            action: "ADD_REVIEW_COMMENT",
            targetType: "version",
            targetId: dto.versionId,
            projectId: sub.projectId,
            summary: `Added ${dto.category} comment on version ${dto.versionId}.`,
        });
        return comment;
    }
    async submitRecommendation(user, submissionId, dto) {
        const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
        if (!sub)
            throw new common_1.NotFoundException("Submission not found.");
        const status = dto.recommendation === "approve"
            ? client_1.SubmissionStatus.RECOMMENDED_APPROVE
            : dto.recommendation === "request_revision"
                ? client_1.SubmissionStatus.RECOMMENDED_REVISION
                : client_1.SubmissionStatus.IN_REVIEW;
        const updated = await this.prisma.designSubmission.update({
            where: { id: submissionId },
            data: {
                status,
                reviewerId: user.id,
                reviewerRecommendation: dto.recommendation,
                recommendationNotes: dto.notes,
            },
        });
        await this.audit.record({
            actorId: user.id,
            action: "REVIEW_RECOMMENDATION",
            targetType: "submission",
            targetId: submissionId,
            projectId: sub.projectId,
            summary: `Reviewer recommended "${dto.recommendation}" for ${sub.referenceCode}.`,
        });
        return updated;
    }
    async issueDecision(user, submissionId, dto) {
        const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
        if (!sub)
            throw new common_1.NotFoundException("Submission not found.");
        if (sub.submittedById === user.id) {
            throw new common_1.ForbiddenException("Separation of duties violation: the submitter cannot approve or reject their own submission.");
        }
        const referenceNumber = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const nextSubStatus = dto.decision === client_1.DecisionOutcome.APPROVED
            ? client_1.SubmissionStatus.APPROVED
            : dto.decision === client_1.DecisionOutcome.REJECTED
                ? client_1.SubmissionStatus.REJECTED
                : dto.decision === client_1.DecisionOutcome.REQUEST_REVISION
                    ? client_1.SubmissionStatus.RECOMMENDED_REVISION
                    : client_1.SubmissionStatus.RETURNED;
        const nextVerStatus = dto.decision === client_1.DecisionOutcome.APPROVED
            ? client_1.DrawingVersionStatus.APPROVED
            : dto.decision === client_1.DecisionOutcome.REQUEST_REVISION
                ? client_1.DrawingVersionStatus.REVISION_REQUESTED
                : client_1.DrawingVersionStatus.SUBMITTED;
        const decision = await this.prisma.$transaction(async (tx) => {
            await tx.designSubmission.update({
                where: { id: submissionId },
                data: { status: nextSubStatus },
            });
            await tx.drawingVersion.update({
                where: { id: sub.versionId },
                data: { status: nextVerStatus, locked: dto.decision === client_1.DecisionOutcome.APPROVED },
            });
            return tx.approvalDecision.create({
                data: {
                    submissionId,
                    versionId: sub.versionId,
                    officerId: user.id,
                    decision: dto.decision,
                    reason: dto.reason,
                    referenceNumber,
                },
            });
        });
        await this.audit.record({
            actorId: user.id,
            action: "FORMAL_APPROVAL_DECISION",
            targetType: "decision",
            targetId: decision.id,
            projectId: sub.projectId,
            summary: `Issued formal decision ${dto.decision} (${referenceNumber}) for ${sub.referenceCode}.`,
            beforeValue: sub.status,
            afterValue: nextSubStatus,
        });
        return decision;
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map