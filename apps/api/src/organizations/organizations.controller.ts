import { Controller, Get, Param, Req, UseGuards } from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { organizationMemberships, organizations } from "../db/schema";
import { AuthenticatedRequest, JwtAuthGuard } from "../auth/auth.guard";
import { OrganizationAccessGuard, RequireOrganizationAction } from "../tenancy/organization-access";

@Controller("organizations")
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  async listMine(@Req() request: AuthenticatedRequest) {
    const memberships = await this.database.db.select({
      id: organizations.id, name: organizations.name, slug: organizations.slug, role: organizationMemberships.role,
    }).from(organizationMemberships)
      .innerJoin(organizations, eq(organizations.id, organizationMemberships.organizationId))
      .where(and(eq(organizationMemberships.userId, request.user!.id), eq(organizationMemberships.status, "active")));
    return { organizations: memberships };
  }

  @Get(":organizationId")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("organization.read")
  async getOne(@Param("organizationId") organizationId: string) {
    const [organization] = await this.database.db.select({ id: organizations.id, name: organizations.name, slug: organizations.slug })
      .from(organizations).where(eq(organizations.id, organizationId)).limit(1);
    return { organization };
  }
}
