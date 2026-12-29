import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { jwtVerify } from "jose";
import type { Request } from "express";

export interface AuthenticatedRequest extends Request { user?: { id: string }; organization?: { id: string; role: string }; }

export function getAccessToken(request: Request): string | undefined {
  const authorization = request.headers.authorization;
  if (authorization?.startsWith("Bearer ")) return authorization.slice(7) || undefined;
  const cookie = request.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith("on_access="));
  if (!cookie) return undefined;
  try {
    return decodeURIComponent(cookie.slice("on_access=".length)) || undefined;
  } catch {
    return undefined;
  }
}

export function usesCookieSession(request: Request): boolean {
  return !request.headers.authorization?.startsWith("Bearer ") && Boolean(getAccessToken(request));
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = getAccessToken(request);
    if (usesCookieSession(request) && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      const expectedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
      if (request.headers.origin !== expectedOrigin) throw new UnauthorizedException("Invalid request origin");
    }
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || Buffer.byteLength(secret) < 32) throw new UnauthorizedException("A valid session is required");
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
      if (payload.tokenUse !== "access" || typeof payload.sub !== "string") throw new Error("Invalid access token");
      request.user = { id: payload.sub };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired session");
    }
  }
}
