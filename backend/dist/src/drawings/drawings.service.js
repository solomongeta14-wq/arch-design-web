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
exports.DrawingsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
const ALLOWED_TYPES = new Set(["PDF", "PNG", "JPG", "JPEG", "DWG", "DXF"]);
let DrawingsService = class DrawingsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async uploadImmutableVersion(user, dto) {
        const ext = dto.fileType.toUpperCase();
        if (!ALLOWED_TYPES.has(ext)) {
            throw new common_1.ConflictException(`Unsupported file type: ${dto.fileType}`);
        }
        const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
        if (!project)
            throw new common_1.NotFoundException("Project not found.");
        if (user.role !== client_1.UserRole.SUPER_ADMIN && project.organizationId !== user.organizationId) {
            throw new common_1.ForbiddenException("Cannot upload drawings to another organization's project.");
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
                    throw new common_1.ConflictException(`Drawing ${dto.drawingNumber} already exists in ${dto.discipline}. Pass drawingId to upload a new revision.`);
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
            await tx.drawingVersion.updateMany({
                where: {
                    drawingId: drawing.id,
                    status: { notIn: [client_1.DrawingVersionStatus.APPROVED, client_1.DrawingVersionStatus.LOCKED] },
                },
                data: { status: client_1.DrawingVersionStatus.SUPERSEDED, locked: true },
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
                    status: client_1.DrawingVersionStatus.DRAFT,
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
    async listVersions(user, drawingId) {
        const drawing = await this.prisma.drawing.findUnique({
            where: { id: drawingId },
            include: { project: true, versions: { orderBy: { uploadedAt: "desc" } } },
        });
        if (!drawing)
            throw new common_1.NotFoundException("Drawing not found.");
        if (user.role !== client_1.UserRole.SUPER_ADMIN &&
            drawing.project.organizationId !== user.organizationId &&
            drawing.project.clientId !== user.id) {
            throw new common_1.ForbiddenException("Access denied.");
        }
        return drawing.versions;
    }
};
exports.DrawingsService = DrawingsService;
exports.DrawingsService = DrawingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], DrawingsService);
//# sourceMappingURL=drawings.service.js.map