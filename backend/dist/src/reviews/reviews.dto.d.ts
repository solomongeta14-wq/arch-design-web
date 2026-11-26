import { DecisionOutcome } from "@prisma/client";
export declare class CreateSubmissionDto {
    projectId: string;
    drawingId: string;
    versionId: string;
    description: string;
    dueDate: string;
    priority?: string;
}
export declare class AddReviewCommentDto {
    versionId: string;
    category: string;
    pageNumber?: number;
    pinX?: number;
    pinY?: number;
    content: string;
}
export declare class ReviewerRecommendationDto {
    recommendation: "approve" | "request_revision" | "reject";
    notes: string;
}
export declare class IssueDecisionDto {
    decision: DecisionOutcome;
    reason: string;
}
