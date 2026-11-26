"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
let AuthService = class AuthService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async registerOrganization(dto) {
        const existingUser = await this.prisma.user.findUnique({ where: { email: dto.adminEmail } });
        if (existingUser) {
            throw new common_1.ConflictException("An account with this email already exists.");
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const result = await this.prisma.$transaction(async (tx) => {
            const org = await tx.organization.create({
                data: {
                    name: dto.orgName,
                    type: dto.orgType,
                    licenseNumber: dto.licenseNumber,
                    address: dto.address,
                    contactEmail: dto.adminEmail,
                    status: client_1.OrganizationStatus.PENDING,
                },
            });
            const user = await tx.user.create({
                data: {
                    email: dto.adminEmail,
                    name: dto.adminName,
                    passwordHash,
                    role: client_1.UserRole.ORG_ADMIN,
                    title: "Organization Administrator",
                    organizationId: org.id,
                },
            });
            return { org, user };
        });
        await this.audit.record({
            actorId: result.user.id,
            action: "REGISTER_ORGANIZATION",
            targetType: "organization",
            targetId: result.org.id,
            summary: `Registered organization ${result.org.name} (pending verification).`,
        });
        return {
            organizationId: result.org.id,
            userId: result.user.id,
            status: result.org.status,
        };
    }
    async login(dto) {
        const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (!user || !user.active) {
            throw new common_1.UnauthorizedException("Invalid credentials or inactive account.");
        }
        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException("Invalid credentials.");
        }
        const token = crypto.randomBytes(32).toString("hex");
        const ttlHours = Number(process.env.SESSION_TTL_HOURS ?? 24);
        const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);
        await this.prisma.session.create({
            data: { token, userId: user.id, expiresAt },
        });
        return {
            token,
            expiresAt,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                organizationId: user.organizationId,
            },
        };
    }
    async logout(token) {
        await this.prisma.session.deleteMany({ where: { token } });
        return { ok: true };
    }
    async inviteUser(organizationId, actorId, dto) {
        const tempHash = await bcrypt.hash(crypto.randomBytes(12).toString("hex"), 10);
        const created = await this.prisma.user.create({
            data: {
                email: dto.email,
                name: dto.name,
                passwordHash: tempHash,
                role: dto.role,
                title: dto.title,
                discipline: dto.discipline,
                organizationId,
            },
        });
        await this.audit.record({
            actorId,
            action: "INVITE_USER",
            targetType: "user",
            targetId: created.id,
            summary: `Invited ${created.email} with role ${created.role}.`,
        });
        return { id: created.id, email: created.email, role: created.role };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], AuthService);
//# sourceMappingURL=auth.service.js.map