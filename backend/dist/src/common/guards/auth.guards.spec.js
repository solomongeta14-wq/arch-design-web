"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const auth_guards_1 = require("./auth.guards");
describe("RolesGuard", () => {
    const makeContext = (role) => ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
            getRequest: () => ({ user: { role } }),
        }),
    });
    it("allows authorized role", () => {
        const reflector = { getAllAndOverride: () => [client_1.UserRole.APPROVING_OFFICER] };
        const guard = new auth_guards_1.RolesGuard(reflector);
        expect(guard.canActivate(makeContext(client_1.UserRole.APPROVING_OFFICER))).toBe(true);
    });
    it("denies disallowed role", () => {
        const reflector = { getAllAndOverride: () => [client_1.UserRole.APPROVING_OFFICER] };
        const guard = new auth_guards_1.RolesGuard(reflector);
        expect(() => guard.canActivate(makeContext(client_1.UserRole.CLIENT))).toThrow(common_1.ForbiddenException);
    });
});
//# sourceMappingURL=auth.guards.spec.js.map