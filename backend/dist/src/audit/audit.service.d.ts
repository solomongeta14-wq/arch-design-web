import { PrismaService } from "../prisma/prisma.service";
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    record(params: {
        actorId: string;
        action: string;
        targetType: string;
        targetId: string;
        projectId?: string;
        summary: string;
        beforeValue?: string;
        afterValue?: string;
    }): Promise<any>;
    findForOrganization(organizationId: string, projectId?: string): Promise<any>;
}
