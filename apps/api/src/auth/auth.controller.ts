import { Body, Controller, ForbiddenException, Get, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService, type LoginInput, type RegisterInput } from "./auth.service";
import { AuthenticatedRequest, JwtAuthGuard } from "./auth.guard";

const COOKIE_NAME = "on_access";
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" as const : "lax" as const,
  path: "/api",
  maxAge: 60 * 60 * 1000,
});

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private assertWebOrigin(request: Request) {
    const expectedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
    if (request.headers.origin !== expectedOrigin) throw new ForbiddenException("Requests must originate from the configured newsroom web application");
  }

  private setSessionCookie(response: Response, accessToken: string) {
    response.cookie(COOKIE_NAME, accessToken, cookieOptions());
  }

  @Post("register")
  async register(@Req() request: Request, @Body() body: RegisterInput, @Res({ passthrough: true }) response: Response) {
    this.assertWebOrigin(request);
    const { accessToken, ...result } = await this.auth.register(body);
    this.setSessionCookie(response, accessToken);
    return result;
  }

  @Post("login")
  async login(@Req() request: Request, @Body() body: LoginInput, @Res({ passthrough: true }) response: Response) {
    this.assertWebOrigin(request);
    const { accessToken, ...result } = await this.auth.login(body);
    this.setSessionCookie(response, accessToken);
    return result;
  }

  @Get("session")
  @UseGuards(JwtAuthGuard)
  session(@Req() request: AuthenticatedRequest) {
    return this.auth.getSession(request.user!.id);
  }

  @Post("logout")
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    this.assertWebOrigin(request);
    response.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/api",
    });
    return { success: true };
  }
}
