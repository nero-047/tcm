import { Controller, Post, Get, Body, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { signUpSchema, signInSchema, verifyEmailSchema } from "@crm/shared";

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("sign-up")
  async signUp(@Body() body: unknown, @Req() req: any) {
    const data = signUpSchema.parse(body);
    const result = await this.auth.signUp(data);
    this.setRefreshCookie(req.res, result.refreshToken);
    return { accessToken: result.accessToken, user: result.user, tenants: result.tenants };
  }

  @Post("verify-email")
  async verifyEmail(@Body() body: unknown, @Req() req: any) {
    const data = verifyEmailSchema.parse(body);
    await this.auth.verifyEmail(data.userId, data.otp);
    return { verified: true };
  }

  @Post("sign-in")
  async signIn(@Body() body: unknown, @Req() req: any) {
    const data = signInSchema.parse(body);
    const result = await this.auth.signIn(data.email, data.password);
    this.setRefreshCookie(req.res, result.refreshToken);
    return { accessToken: result.accessToken, user: result.user, tenants: result.tenants };
  }

  @UseGuards(AuthGuard("jwt"))
  @Get("me")
  getMe(@Req() req: any) {
    return this.auth.getMe(req.user.userId);
  }

  @UseGuards(AuthGuard("jwt"))
  @Post("sign-out")
  signOut(@Req() req: any) {
    return this.auth.signOut(req.user.userId);
  }

  private setRefreshCookie(res: any, token: string) {
    res.cookie("refreshToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/api/v1/auth",
    });
  }
}
