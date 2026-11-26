import { IsArray, IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateProjectRequestDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsNotEmpty() buildingType!: string;
  @IsString() @IsNotEmpty() siteLocation!: string;
  @IsInt() @Min(1) grossAreaSqm!: number;
  @IsArray() disciplines!: string[];
  @IsNumber() @Min(0) budgetUsd!: number;
  @IsDateString() targetDate!: string;
  @IsString() @IsNotEmpty() description!: string;
}

export class AssignTeamDto {
  @IsString() @IsNotEmpty() userId!: string;
  @IsString() @IsNotEmpty() roleLabel!: string;
  @IsString() @IsNotEmpty() discipline!: string;
  @IsInt() @Min(5) @Max(100) allocationPercent!: number;
}

export class CreateTaskDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsNotEmpty() assigneeId!: string;
  @IsString() @IsNotEmpty() priority!: string;
  @IsDateString() dueDate!: string;
}

export class CreateMilestoneDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsNotEmpty() ownerId!: string;
  @IsDateString() plannedStart!: string;
  @IsDateString() plannedEnd!: string;
}
