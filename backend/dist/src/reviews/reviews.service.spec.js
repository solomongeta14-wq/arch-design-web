"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const reviews_service_1 = require("./reviews.service");
describe("ReviewsService — Separation of Duties & Version Binding", () => {
    const mockPrisma = {
        designSubmission: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
        reviewComment: { create: jest.fn() },
        drawingVersion: { update: jest.fn() },
        approvalDecision: { create: jest.fn() },
        $transaction: jest.fn((cb) => cb(mockPrisma)),
    };
    const mockAudit = { record: jest.fn() };
    const service = new reviews_service_1.ReviewsService(mockPrisma, mockAudit);
    it("blocks submitter from formally approving their own submission", async () => {
        mockPrisma.designSubmission.findUnique.mockResolvedValue({
            id: "SUB-1",
            submittedById: "USR-4",
            versionId: "VER-1",
            projectId: "PRJ-1",
            referenceCode: "SUB-2026-001",
            status: "SUBMITTED",
        });
        await expect(service.issueDecision({ id: "USR-4", email: "a@b.com", name: "Liam", role: "APPROVING_OFFICER", organizationId: "ORG-1" }, "SUB-1", { decision: client_1.DecisionOutcome.APPROVED, reason: "Self-approval attempt" })).rejects.toThrow(common_1.ForbiddenException);
    });
    it("rejects review comments that do not match the submission versionId", async () => {
        mockPrisma.designSubmission.findUnique.mockResolvedValue({
            id: "SUB-1",
            versionId: "VER-2",
            projectId: "PRJ-1",
        });
        await expect(service.addComment({ id: "USR-6", email: "r@b.com", name: "Rev", role: "REVIEWER", organizationId: "ORG-1" }, "SUB-1", { versionId: "VER-1", category: "technical_issue", content: "Mismatch" })).rejects.toThrow(common_1.ForbiddenException);
    });
});
//# sourceMappingURL=reviews.service.spec.js.map