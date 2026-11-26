import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { AddReviewCommentDto, CreateSubmissionDto, IssueDecisionDto, ReviewerRecommendationDto } from "./reviews.dto";
import { ReviewsService } from "./reviews.service";
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    createSubmission(user: AuthenticatedUser, dto: CreateSubmissionDto): Promise<any>;
    addComment(user: AuthenticatedUser, id: string, dto: AddReviewCommentDto): Promise<any>;
    recommend(user: AuthenticatedUser, id: string, dto: ReviewerRecommendationDto): Promise<any>;
    issueDecision(user: AuthenticatedUser, id: string, dto: IssueDecisionDto): Promise<any>;
}
