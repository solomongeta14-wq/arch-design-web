import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { AddReviewCommentDto, CreateSubmissionDto, IssueDecisionDto, ReviewerRecommendationDto } from "./reviews.dto";
export declare class ReviewsService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
    createSubmission(user: AuthenticatedUser, dto: CreateSubmissionDto): Promise<any>;
    addComment(user: AuthenticatedUser, submissionId: string, dto: AddReviewCommentDto): Promise<any>;
    submitRecommendation(user: AuthenticatedUser, submissionId: string, dto: ReviewerRecommendationDto): Promise<any>;
    issueDecision(user: AuthenticatedUser, submissionId: string, dto: IssueDecisionDto): Promise<any>;
}
