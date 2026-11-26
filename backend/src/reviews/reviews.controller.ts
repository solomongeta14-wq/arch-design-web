import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser, CurrentUser, Roles } from "../common/decorators/auth.decorators";
import { RolesGuard, SessionAuthGuard } from "../common/guards/auth.guards";
import {
  AddReviewCommentDto,
  CreateSubmissionDto,
  IssueDecisionDto,
  ReviewerRecommendationDto,
} from "./reviews.dto";
import { ReviewsService } from "./reviews.service";

@ApiTags("Reviews & Approvals")
@ApiBearerAuth()
@UseGuards(SessionAuthGuard, RolesGuard)
@Controller("api/v1/reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post("submissions")
  @Roles(UserRole.ARCHITECT_ENGINEER, UserRole.PROJECT_MANAGER)
  createSubmission(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSubmissionDto) {
    return this.reviewsService.createSubmission(user, dto);
  }

  @Post("submissions/:id/comments")
  @Roles(UserRole.REVIEWER, UserRole.ARCHITECT_ENGINEER, UserRole.PROJECT_MANAGER, UserRole.APPROVING_OFFICER)
  addComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: AddReviewCommentDto
  ) {
    return this.reviewsService.addComment(user, id, dto);
  }

  @Post("submissions/:id/recommendation")
  @Roles(UserRole.REVIEWER)
  recommend(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: ReviewerRecommendationDto
  ) {
    return this.reviewsService.submitRecommendation(user, id, dto);
  }

  @Post("submissions/:id/decision")
  @Roles(UserRole.APPROVING_OFFICER)
  issueDecision(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: IssueDecisionDto
  ) {
    return this.reviewsService.issueDecision(user, id, dto);
  }
}
