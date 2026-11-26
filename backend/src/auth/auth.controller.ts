import { Body, Controller, Headers, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser, CurrentUser, Roles } from "../common/decorators/auth.decorators";
import { RolesGuard, SessionAuthGuard } from "../common/guards/auth.guards";
import { InviteUserDto, LoginDto, RegisterOrgDto } from "./auth.dto";
import { AuthService } from "./auth.service";

@ApiTags("Authentication")
@Controller("api/v1/auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register-organization")
  register(@Body() dto: RegisterOrgDto) {
    return this.authService.registerOrganization(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("logout")
  @ApiBearerAuth()
  @UseGuards(SessionAuthGuard)
  logout(@Headers("authorization") authHeader?: string) {
    const token = authHeader?.replace("Bearer ", "").trim() ?? "";
    return this.authService.logout(token);
  }

  @Post("invite")
  @ApiBearerAuth()
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)
  invite(@CurrentUser() user: AuthenticatedUser, @Body() dto: InviteUserDto) {
    return this.authService.inviteUser(user.organizationId, user.id, dto);
  }
}
