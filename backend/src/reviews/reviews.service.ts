import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DecisionOutcome, DrawingVersionStatus, SubmissionStatus } from "@prisma/client";
import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import {
  AddReviewCommentDto,
  CreateSubmissionDto,
  IssueDecisionDto,
  ReviewerRecommendationDto,
} from "./reviews.dto";

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async createSubmission(user: AuthenticatedUser, dto: CreateSubmissionDto) {
    const version = await this.prisma.drawingVersion.findUnique({
      where: { id: dto.versionId },
      include: { drawing: true },
    });
    if (!version || version.drawingId !== dto.drawingId) {
      throw new NotFoundException("Drawing version not found.");
    }

    const referenceCode = `SUB-2026-${Math.floor(100 + Math.random() * 899)}`;
    const submission = await this.prisma.$transaction(async (tx) => {
      await tx.drawingVersion.update({
        where: { id: dto.versionId },
        data: { status: DrawingVersionStatus.SUBMITTED },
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

  async addComment(user: AuthenticatedUser, submissionId: string, dto: AddReviewCommentDto) {
    const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
    if (!sub) throw new NotFoundException("Submission not found.");
    if (sub.versionId !== dto.versionId) {
      throw new ForbiddenException("Comments must reference the exact submitted drawing version.");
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

  async submitRecommendation(user: AuthenticatedUser, submissionId: string, dto: ReviewerRecommendationDto) {
    const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
    if (!sub) throw new NotFoundException("Submission not found.");

    const status =
      dto.recommendation === "approve"
        ? SubmissionStatus.RECOMMENDED_APPROVE
        : dto.recommendation === "request_revision"
        ? SubmissionStatus.RECOMMENDED_REVISION
        : SubmissionStatus.IN_REVIEW;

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

  async issueDecision(user: AuthenticatedUser, submissionId: string, dto: IssueDecisionDto) {
    const sub = await this.prisma.designSubmission.findUnique({ where: { id: submissionId } });
    if (!sub) throw new NotFoundException("Submission not found.");

    // Separation of duties enforcement
    if (sub.submittedById === user.id) {
      throw new ForbiddenException(
        "Separation of duties violation: the submitter cannot approve or reject their own submission."
      );
    }

    const referenceNumber = `APP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const nextSubStatus =
      dto.decision === DecisionOutcome.APPROVED
        ? SubmissionStatus.APPROVED
        : dto.decision === DecisionOutcome.REJECTED
        ? SubmissionStatus.REJECTED
        : dto.decision === DecisionOutcome.REQUEST_REVISION
        ? SubmissionStatus.RECOMMENDED_REVISION
        : SubmissionStatus.RETURNED;

    const nextVerStatus =
      dto.decision === DecisionOutcome.APPROVED
        ? DrawingVersionStatus.APPROVED
        : dto.decision === DecisionOutcome.REQUEST_REVISION
        ? DrawingVersionStatus.REVISION_REQUESTED
        : DrawingVersionStatus.SUBMITTED;

    const decision = await this.prisma.$transaction(async (tx) => {
      await tx.designSubmission.update({
        where: { id: submissionId },
        data: { status: nextSubStatus },
      });
      await tx.drawingVersion.update({
        where: { id: sub.versionId },
        data: { status: nextVerStatus, locked: dto.decision === DecisionOutcome.APPROVED },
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
}
