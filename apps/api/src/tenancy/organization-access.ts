import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { and, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { organizationMemberships } from "../db/schema";
import type { AuthenticatedRequest } from "../auth/auth.guard";
import { authorizeOrganizationAction, type OrganizationAction } from "./tenant-access";

const ACTION_KEY = "organization_action";
export const RequireOrganizationAction = (action: OrganizationAction) => SetMetadata(ACTION_KEY, action);
export const CurrentOrganization = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  return context.switchToHttp().getRequest<AuthenticatedRequest>().organization;
});

@Injectable()
export class OrganizationAccessGuard implements CanActivate {
  constructor(private readonly database: DatabaseService, private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = request.user?.id;
    const rawOrganizationId = request.params.organizationId;
    const organizationId = Array.isArray(rawOrganizationId) ? rawOrganizationId[0] : rawOrganizationId;
    if (!userId || typeof organizationId !== "string" || !organizationId) {
      throw new ForbiddenException("Organization context is required");
    }

    const [membership] = await this.database.db.select().from(organizationMemberships).where(and(
      eq(organizationMemberships.userId, userId),
      eq(organizationMemberships.organizationId, organizationId),
      eq(organizationMemberships.status, "active"),
    )).limit(1);
    const action = this.reflector.getAllAndOverride<OrganizationAction>(ACTION_KEY, [context.getHandler(), context.getClass()]) ?? "organization.read";
    if (!membership || !authorizeOrganizationAction({
      userId: membership.userId,
      organizationId: membership.organizationId,
      role: membership.role as "owner" | "admin" | "editor" | "author" | "viewer",
      status: membership.status as "active" | "invited" | "suspended",
    }, action, organizationId)) {
      throw new ForbiddenException("You do not have access to this organization action");
    }

    request.organization = { id: membership.organizationId, role: membership.role };
    return true;
  }
}
