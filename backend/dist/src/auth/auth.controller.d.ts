import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { InviteUserDto, LoginDto, RegisterOrgDto } from "./auth.dto";
import { AuthService } from "./auth.service";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterOrgDto): Promise<{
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
    logout(authHeader?: string): Promise<{
        ok: boolean;
    }>;
    invite(user: AuthenticatedUser, dto: InviteUserDto): Promise<{
        id: any;
        email: any;
        role: any;
    }>;
}
