import { UserRole } from "@prisma/client";
export declare const ROLES_KEY = "archflow_roles";
export declare const Roles: (...roles: UserRole[]) => import("@nestjs/common").CustomDecorator<string>;
export interface AuthenticatedUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    organizationId: string;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
