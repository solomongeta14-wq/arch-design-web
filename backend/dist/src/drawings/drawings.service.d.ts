import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateDrawingVersionDto } from "./drawings.dto";
export declare class DrawingsService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
    uploadImmutableVersion(user: AuthenticatedUser, dto: CreateDrawingVersionDto): Promise<any>;
    listVersions(user: AuthenticatedUser, drawingId: string): Promise<any>;
}
