import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { AssignTeamDto, CreateMilestoneDto, CreateProjectRequestDto, CreateTaskDto } from "./projects.dto";
import { ProjectsService } from "./projects.service";
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    createRequest(user: AuthenticatedUser, dto: CreateProjectRequestDto): Promise<any>;
    acceptRequest(user: AuthenticatedUser, id: string): Promise<any>;
    listProjects(user: AuthenticatedUser): Promise<any>;
    getProject(user: AuthenticatedUser, id: string): Promise<any>;
    assignTeam(user: AuthenticatedUser, id: string, dto: AssignTeamDto): Promise<any>;
    createTask(user: AuthenticatedUser, id: string, dto: CreateTaskDto): Promise<any>;
    createMilestone(user: AuthenticatedUser, id: string, dto: CreateMilestoneDto): Promise<any>;
}
