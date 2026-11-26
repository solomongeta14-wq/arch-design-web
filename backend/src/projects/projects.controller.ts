import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser, CurrentUser, Roles } from "../common/decorators/auth.decorators";
import { RolesGuard, SessionAuthGuard } from "../common/guards/auth.guards";
import { AssignTeamDto, CreateMilestoneDto, CreateProjectRequestDto, CreateTaskDto } from "./projects.dto";
import { ProjectsService } from "./projects.service";

@ApiTags("Projects")
@ApiBearerAuth()
@UseGuards(SessionAuthGuard, RolesGuard)
@Controller("api/v1/projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post("requests")
  @Roles(UserRole.CLIENT, UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  createRequest(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProjectRequestDto) {
    return this.projectsService.createRequest(user, dto);
  }

  @Post("requests/:id/accept")
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  acceptRequest(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.projectsService.acceptRequest(user, id);
  }

  @Get()
  listProjects(@CurrentUser() user: AuthenticatedUser) {
    return this.projectsService.listProjects(user);
  }

  @Get(":id")
  getProject(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.projectsService.getProjectById(user, id);
  }

  @Post(":id/assignments")
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN)
  assignTeam(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: AssignTeamDto
  ) {
    return this.projectsService.assignTeam(user, id, dto);
  }

  @Post(":id/tasks")
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER, UserRole.ARCHITECT_ENGINEER)
  createTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: CreateTaskDto
  ) {
    return this.projectsService.createTask(user, id, dto);
  }

  @Post(":id/milestones")
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER)
  createMilestone(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: CreateMilestoneDto
  ) {
    return this.projectsService.createMilestone(user, id, dto);
  }
}
