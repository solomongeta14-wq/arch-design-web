import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { AssignTeamDto, CreateMilestoneDto, CreateProjectRequestDto, CreateTaskDto } from "./projects.dto";
export declare class ProjectsService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
    createRequest(user: AuthenticatedUser, dto: CreateProjectRequestDto): Promise<any>;
    acceptRequest(user: AuthenticatedUser, requestId: string): Promise<any>;
    listProjects(user: AuthenticatedUser): Promise<any>;
    getProjectById(user: AuthenticatedUser, projectId: string): Promise<any>;
    assignTeam(user: AuthenticatedUser, projectId: string, dto: AssignTeamDto): Promise<any>;
    createTask(user: AuthenticatedUser, projectId: string, dto: CreateTaskDto): Promise<any>;
    createMilestone(user: AuthenticatedUser, projectId: string, dto: CreateMilestoneDto): Promise<any>;
}
