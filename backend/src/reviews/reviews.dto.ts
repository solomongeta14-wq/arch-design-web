import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { DecisionOutcome } from "@prisma/client";

export class CreateSubmissionDto {
  @IsString() @IsNotEmpty() projectId!: string;
  @IsString() @IsNotEmpty() drawingId!: string;
  @IsString() @IsNotEmpty() versionId!: string;
  @IsString() @IsNotEmpty() description!: string;
  @IsDateString() dueDate!: string;
  @IsString() @IsOptional() priority?: string;
}

export class AddReviewCommentDto {
  @IsString() @IsNotEmpty() versionId!: string;
  @IsString() @IsNotEmpty() category!: string;
  @IsInt() @IsOptional() pageNumber?: number;
  @IsNumber() @IsOptional() pinX?: number;
  @IsNumber() @IsOptional() pinY?: number;
  @IsString() @IsNotEmpty() content!: string;
}

export class ReviewerRecommendationDto {
  @IsString() @IsNotEmpty() recommendation!: "approve" | "request_revision" | "reject";
  @IsString() @IsNotEmpty() notes!: string;
}

export class IssueDecisionDto {
  @IsEnum(DecisionOutcome) decision!: DecisionOutcome;
  @IsString() @IsNotEmpty() reason!: string;
}
