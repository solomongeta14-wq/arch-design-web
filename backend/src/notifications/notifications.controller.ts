import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { AuthenticatedUser, CurrentUser } from "../common/decorators/auth.decorators";
import { SessionAuthGuard } from "../common/guards/auth.guards";
import { PrismaService } from "../prisma/prisma.service";

export class SendMessageDto {
  @IsString() @IsNotEmpty() content!: string;
  @IsString() @IsOptional() attachmentName?: string;
}

@ApiTags("Notifications & Communication")
@ApiBearerAuth()
@UseGuards(SessionAuthGuard)
@Controller("api/v1")
export class NotificationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("notifications")
  listMyNotifications(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
  }

  @Patch("notifications/:id/read")
  markRead(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { read: true },
    });
  }

  @Get("projects/:projectId/messages")
  listProjectMessages(@Param("projectId") projectId: string) {
    return this.prisma.projectMessage.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    });
  }

  @Post("projects/:projectId/messages")
  sendProjectMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Param("projectId") projectId: string,
    @Body() dto: SendMessageDto
  ) {
    return this.prisma.projectMessage.create({
      data: {
        projectId,
        senderId: user.id,
        content: dto.content,
        attachmentName: dto.attachmentName,
      },
    });
  }
}
