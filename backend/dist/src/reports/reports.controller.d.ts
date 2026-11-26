import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
export declare class ReportsController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSummary(user: AuthenticatedUser, from?: string): Promise<{
        totalProjects: any;
        totalVersions: any;
        approvals: any;
        rejectionsOrRevisions: any;
    }>;
    exportCsv(user: AuthenticatedUser): Promise<string>;
}
