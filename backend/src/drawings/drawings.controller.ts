import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser, CurrentUser, Roles } from "../common/decorators/auth.decorators";
import { RolesGuard, SessionAuthGuard } from "../common/guards/auth.guards";
import { CreateDrawingVersionDto } from "./drawings.dto";
import { DrawingsService } from "./drawings.service";

@ApiTags("Drawings & Immutable Versions")
@ApiBearerAuth()
@UseGuards(SessionAuthGuard, RolesGuard)
@Controller("api/v1/drawings")
export class DrawingsController {
  constructor(private readonly drawingsService: DrawingsService) {}

  @Post("versions")
  @Roles(UserRole.ARCHITECT_ENGINEER, UserRole.PROJECT_MANAGER, UserRole.DOCUMENT_CONTROLLER)
  uploadVersion(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateDrawingVersionDto) {
    return this.drawingsService.uploadImmutableVersion(user, dto);
  }

  @Get(":drawingId/versions")
  listVersions(@CurrentUser() user: AuthenticatedUser, @Param("drawingId") drawingId: string) {
    return this.drawingsService.listVersions(user, drawingId);
  }
}
