import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export class CreateDrawingVersionDto {
  @IsString() @IsNotEmpty() projectId!: string;
  @IsString() @IsOptional() drawingId?: string;
  @IsString() @IsNotEmpty() drawingNumber!: string;
  @IsString() @IsNotEmpty() discipline!: string;
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() folder?: string;
  @IsString() @IsNotEmpty() fileName!: string;
  @IsString() @IsNotEmpty() fileType!: string;
  @IsInt() @Min(1) fileSizeBytes!: number;
  @IsString() @IsNotEmpty() revisionNotes!: string;
}
