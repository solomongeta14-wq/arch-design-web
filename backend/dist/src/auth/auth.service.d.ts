import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { InviteUserDto, LoginDto, RegisterOrgDto } from "./auth.dto";
export declare class AuthService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
    registerOrganization(dto: RegisterOrgDto): Promise<{
        organizationId: any;
        userId: any;
        status: any;
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        expiresAt: Date;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            organizationId: any;
        };
    }>;
    logout(token: string): Promise<{
        ok: boolean;
    }>;
    inviteUser(organizationId: string, actorId: string, dto: InviteUserDto): Promise<{
        id: any;
        email: any;
        role: any;
    }>;
}
