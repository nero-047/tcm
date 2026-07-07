import { Controller, Post, Get, Body, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { signUpSchema, signInSchema } from "@crm/shared";

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("sign-up")
  async signUp(@Body() body: unknown) {
    const data = signUpSchema.parse(body);
    return this.auth.signUp(data);
  }

  @Post("sign-in")
  async signIn(@Body() body: unknown, @Req() req: Request) {
    const data = signInSchema.parse(body);
    const result = await this.auth.signIn(data.email, data.password);
    const res = (req as any).res;
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/api/v1/auth",
    });
    return { user: result.user, tenants: result.tenants };
  }

  @UseGuards(AuthGuard("jwt"))
  @Get("me")
  getMe(@Req() req: any) {
    return this.auth.getMe(req.user.userId);
  }

  @Post("sign-out")
  signOut(@Req() req: any) {
    const token = req.cookies?.refreshToken;
    if (token) return this.auth.signOut(token);
  }
}
