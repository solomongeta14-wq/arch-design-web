import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { OrganizationStatus, UserRole } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { InviteUserDto, LoginDto, RegisterOrgDto } from "./auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async registerOrganization(dto: RegisterOrgDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.adminEmail } });
    if (existingUser) {
      throw new ConflictException("An account with this email already exists.");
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
          status: OrganizationStatus.PENDING,
        },
      });

      const user = await tx.user.create({
        data: {
          email: dto.adminEmail,
          name: dto.adminName,
          passwordHash,
          role: UserRole.ORG_ADMIN,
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

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.active) {
      throw new UnauthorizedException("Invalid credentials or inactive account.");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials.");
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

  async logout(token: string) {
    await this.prisma.session.deleteMany({ where: { token } });
    return { ok: true };
  }

  async inviteUser(organizationId: string, actorId: string, dto: InviteUserDto) {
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
}
