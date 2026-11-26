import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DrawingVersionStatus, UserRole } from "@prisma/client";
import * as crypto from "crypto";
import { AuthenticatedUser } from "../common/decorators/auth.decorators";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateDrawingVersionDto } from "./drawings.dto";

const ALLOWED_TYPES = new Set(["PDF", "PNG", "JPG", "JPEG", "DWG", "DXF"]);

@Injectable()
export class DrawingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async uploadImmutableVersion(user: AuthenticatedUser, dto: CreateDrawingVersionDto) {
    const ext = dto.fileType.toUpperCase();
    if (!ALLOWED_TYPES.has(ext)) {
      throw new ConflictException(`Unsupported file type: ${dto.fileType}`);
    }

    const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
    if (!project) throw new NotFoundException("Project not found.");

    if (user.role !== UserRole.SUPER_ADMIN && project.organizationId !== user.organizationId) {
      throw new ForbiddenException("Cannot upload drawings to another organization's project.");
    }

    const checksumSha256 = crypto
      .createHash("sha256")
      .update(`${dto.projectId}:${dto.drawingNumber}:${dto.fileName}:${Date.now()}`)
      .digest("hex");

    const result = await this.prisma.$transaction(async (tx) => {
      let drawing = dto.drawingId
        ? await tx.drawing.findUnique({ where: { id: dto.drawingId } })
        : null;

      if (!drawing) {
        const dup = await tx.drawing.findFirst({
          where: {
            projectId: dto.projectId,
            discipline: dto.discipline,
            drawingNumber: dto.drawingNumber.toUpperCase(),
          },
        });
        if (dup) {
          throw new ConflictException(
            `Drawing ${dto.drawingNumber} already exists in ${dto.discipline}. Pass drawingId to upload a new revision.`
          );
        }
        drawing = await tx.drawing.create({
          data: {
            projectId: dto.projectId,
            drawingNumber: dto.drawingNumber.toUpperCase(),
            discipline: dto.discipline,
            title: dto.title,
            description: dto.description ?? "",
            folder: dto.folder ?? "01 - General",
          },
        });
      }

      const priorCount = await tx.drawingVersion.count({ where: { drawingId: drawing.id } });
      const versionNumber = `v${priorCount + 1}.0`;
      const storagePath = `/private/storage/${dto.projectId}/${drawing.id}/${versionNumber}/${dto.fileName}`;

      // Mark prior non-approved versions as superseded without ever deleting or overwriting them
      await tx.drawingVersion.updateMany({
        where: {
          drawingId: drawing.id,
          status: { notIn: [DrawingVersionStatus.APPROVED, DrawingVersionStatus.LOCKED] },
        },
        data: { status: DrawingVersionStatus.SUPERSEDED, locked: true },
      });

      const version = await tx.drawingVersion.create({
        data: {
          drawingId: drawing.id,
          versionNumber,
          fileName: dto.fileName,
          fileType: ext,
          fileSizeBytes: dto.fileSizeBytes,
          storagePath,
          checksumSha256,
          uploadedById: user.id,
          revisionNotes: dto.revisionNotes,
          status: DrawingVersionStatus.DRAFT,
        },
      });

      await tx.drawing.update({
        where: { id: drawing.id },
        data: { currentVersionId: version.id },
      });

      return { drawing, version };
    });

    await this.audit.record({
      actorId: user.id,
      action: "UPLOAD_IMMUTABLE_VERSION",
      targetType: "version",
      targetId: result.version.id,
      projectId: dto.projectId,
      summary: `Uploaded immutable ${result.version.versionNumber} for ${result.drawing.drawingNumber} (SHA-256: ${checksumSha256.slice(0, 12)}...).`,
    });

    return result;
  }

  async listVersions(user: AuthenticatedUser, drawingId: string) {
    const drawing = await this.prisma.drawing.findUnique({
      where: { id: drawingId },
      include: { project: true, versions: { orderBy: { uploadedAt: "desc" } } },
    });
    if (!drawing) throw new NotFoundException("Drawing not found.");
    if (
      user.role !== UserRole.SUPER_ADMIN &&
      drawing.project.organizationId !== user.organizationId &&
      drawing.project.clientId !== user.id
    ) {
      throw new ForbiddenException("Access denied.");
    }
    return drawing.versions;
  }
}
