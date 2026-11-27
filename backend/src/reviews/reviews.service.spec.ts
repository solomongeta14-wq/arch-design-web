import { ForbiddenException } from "@nestjs/common";
import { DecisionOutcome } from "@prisma/client";
import { ReviewsService } from "./reviews.service";

describe("ReviewsService — Separation of Duties & Version Binding", () => {
  const mockPrisma: any = {
    designSubmission: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    reviewComment: { create: jest.fn() },
    drawingVersion: { update: jest.fn() },
    approvalDecision: { create: jest.fn() },
    $transaction: jest.fn((cb: (tx: unknown) => unknown) => cb(mockPrisma)),
  };

  const mockAudit = { record: jest.fn() };
  const service = new ReviewsService(mockPrisma as never, mockAudit as never);

  it("blocks submitter from formally approving their own submission", async () => {
    mockPrisma.designSubmission.findUnique.mockResolvedValue({
      id: "SUB-1",
      submittedById: "USR-4",
      versionId: "VER-1",
      projectId: "PRJ-1",
      referenceCode: "SUB-2026-001",
      status: "SUBMITTED",
    });

    await expect(
      service.issueDecision(
        { id: "USR-4", email: "a@b.com", name: "Liam", role: "APPROVING_OFFICER", organizationId: "ORG-1" },
        "SUB-1",
        { decision: DecisionOutcome.APPROVED, reason: "Self-approval attempt" }
      )
    ).rejects.toThrow(ForbiddenException);
  });

  it("rejects review comments that do not match the submission versionId", async () => {
    mockPrisma.designSubmission.findUnique.mockResolvedValue({
      id: "SUB-1",
      versionId: "VER-2",
      projectId: "PRJ-1",
    });

    await expect(
      service.addComment(
        { id: "USR-6", email: "r@b.com", name: "Rev", role: "REVIEWER", organizationId: "ORG-1" },
        "SUB-1",
        { versionId: "VER-1", category: "technical_issue", content: "Mismatch" }
      )
    ).rejects.toThrow(ForbiddenException);
  });
});
