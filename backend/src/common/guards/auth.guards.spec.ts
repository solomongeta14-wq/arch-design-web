import { ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UserRole } from "@prisma/client";
import { RolesGuard } from "./auth.guards";

describe("RolesGuard", () => {
  const makeContext = (role: UserRole) =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role } }),
      }),
    }) as never;

  it("allows authorized role", () => {
    const reflector = { getAllAndOverride: () => [UserRole.APPROVING_OFFICER] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext(UserRole.APPROVING_OFFICER))).toBe(true);
  });

  it("denies disallowed role", () => {
    const reflector = { getAllAndOverride: () => [UserRole.APPROVING_OFFICER] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(makeContext(UserRole.CLIENT))).toThrow(ForbiddenException);
  });
});
