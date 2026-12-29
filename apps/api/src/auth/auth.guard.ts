import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { jwtVerify } from "jose";
import type { Request } from "express";

export interface AuthenticatedRequest extends Request { user?: { id: string }; organization?: { id: string; role: string }; }

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || Buffer.byteLength(secret) < 32) throw new UnauthorizedException("A valid bearer token is required");
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
      if (payload.tokenUse !== "access" || typeof payload.sub !== "string") throw new Error("Invalid access token");
      request.user = { id: payload.sub };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired access token");
    }
  }
}
