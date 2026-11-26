import { UserRole } from "@prisma/client";
export declare class RegisterOrgDto {
    orgName: string;
    orgType: string;
    licenseNumber: string;
    address: string;
    adminEmail: string;
    adminName: string;
    password: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class InviteUserDto {
    email: string;
    name: string;
    role: UserRole;
    title: string;
    discipline?: string;
}
