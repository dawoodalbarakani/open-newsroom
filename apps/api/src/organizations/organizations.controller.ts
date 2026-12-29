import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { organizationAuditLogs, organizationMemberships, organizations, users } from "../db/schema";
import { AuthenticatedRequest, JwtAuthGuard } from "../auth/auth.guard";
import { CurrentOrganization, OrganizationAccessGuard, RequireOrganizationAction } from "../tenancy/organization-access";
import { canTransferOwnership, type OrganizationRole } from "../tenancy/tenant-access";

const MEMBER_ROLES = ["admin", "editor", "author", "viewer"] as const;
type MemberRole = (typeof MEMBER_ROLES)[number];

@Controller("organizations")
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly database: DatabaseService) {}

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() body: { name?: string; slug?: string }) {
    const name = body.name?.trim();
    const slug = body.slug?.trim();
    if (!name || name.length > 120) throw new BadRequestException("Organization name is required and must be at most 120 characters");
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
      throw new BadRequestException("Slug must contain lowercase letters, numbers, and hyphens");
    }
    try {
      return await this.database.db.transaction(async (tx) => {
        const [organization] = await tx.insert(organizations).values({ name, slug }).returning({
          id: organizations.id, name: organizations.name, slug: organizations.slug,
        });
        await tx.insert(organizationMemberships).values({
          organizationId: organization.id, userId: request.user!.id, role: "owner", status: "active", joinedAt: new Date(),
        });
        return { organization, role: "owner" as const };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("organizations_slug")) throw new ConflictException("This organization slug is already taken");
      throw error;
    }
  }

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

  @Get(":organizationId/members")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("members.read")
  async listMembers(@CurrentOrganization() organization: { id: string }) {
    const members = await this.database.db.select({
      membershipId: organizationMemberships.id, userId: users.id, email: users.email,
      displayName: users.displayName, role: organizationMemberships.role, status: organizationMemberships.status,
      joinedAt: organizationMemberships.joinedAt, createdAt: organizationMemberships.createdAt,
    }).from(organizationMemberships).innerJoin(users, eq(users.id, organizationMemberships.userId))
      .where(eq(organizationMemberships.organizationId, organization.id));
    return { members };
  }

  @Post(":organizationId/invitations")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("members.invite")
  async invite(
    @CurrentOrganization() organization: { id: string; role: string },
    @Req() request: AuthenticatedRequest,
    @Body() body: { email?: string; role?: MemberRole },
  ) {
    const email = body.email?.trim().toLowerCase();
    const role = body.role ?? "author";
    if (!email || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) throw new BadRequestException("A valid email is required");
    if (!(MEMBER_ROLES as readonly string[]).includes(role)) throw new BadRequestException("A valid non-owner member role is required");
    if (organization.role === "admin" && role === "admin") throw new BadRequestException("Only an owner can invite another administrator");
    const [user] = await this.database.db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (!user) throw new NotFoundException("This user must create an account before they can be invited");
    try {
      const [membership] = await this.database.db.insert(organizationMemberships).values({
        organizationId: organization.id, userId: user.id, role, status: "invited", invitedBy: request.user!.id,
      }).returning({ id: organizationMemberships.id, userId: organizationMemberships.userId, role: organizationMemberships.role, status: organizationMemberships.status });
      return { invitation: membership, delivery: "not_configured" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("organization_memberships_org_user_unique")) throw new ConflictException("This user already has a membership in the organization");
      throw error;
    }
  }

  @Post("invitations/:membershipId/accept")
  async acceptInvitation(@Req() request: AuthenticatedRequest, @Param("membershipId") membershipId: string) {
    const [membership] = await this.database.db.update(organizationMemberships)
      .set({ status: "active", joinedAt: new Date() })
      .where(and(
        eq(organizationMemberships.id, membershipId),
        eq(organizationMemberships.userId, request.user!.id),
        eq(organizationMemberships.status, "invited"),
      )).returning({
        organizationId: organizationMemberships.organizationId, role: organizationMemberships.role,
        status: organizationMemberships.status,
      });
    if (!membership) throw new NotFoundException("Invitation not found or no longer available");
    return { membership };
  }

  @Get(":organizationId/audit-logs")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("audit.read")
  async listAuditLogs(@CurrentOrganization() organization: { id: string }) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const events = await tx.select({
        id: organizationAuditLogs.id, actorUserId: organizationAuditLogs.actorUserId,
        action: organizationAuditLogs.action, targetMembershipId: organizationAuditLogs.targetMembershipId,
        details: organizationAuditLogs.details, createdAt: organizationAuditLogs.createdAt,
      }).from(organizationAuditLogs)
        .where(eq(organizationAuditLogs.organizationId, organization.id))
        .orderBy(desc(organizationAuditLogs.createdAt))
        .limit(100);
      return { events };
    });
  }
  @Post(":organizationId/transfer-ownership")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("members.manage")
  async transferOwnership(
    @CurrentOrganization() organization: { id: string; role: string },
    @Req() request: AuthenticatedRequest,
    @Body() body: { targetMembershipId?: string },
  ) {
    if (!body.targetMembershipId) throw new BadRequestException("targetMembershipId is required");
    const targetMembershipId = body.targetMembershipId;
    if (organization.role !== "owner") throw new BadRequestException("Only the current owner can transfer ownership");
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      await tx.select({ id: organizations.id }).from(organizations)
        .where(eq(organizations.id, organization.id)).for("update");
      const [currentOwner] = await tx.select().from(organizationMemberships).where(and(
        eq(organizationMemberships.organizationId, organization.id),
        eq(organizationMemberships.userId, request.user!.id),
        eq(organizationMemberships.status, "active"),
      )).limit(1);
      if (!currentOwner || currentOwner.role !== "owner") {
        throw new BadRequestException("Your owner privileges have changed; reload and try again");
      }
      const [target] = await tx.select().from(organizationMemberships).where(and(
        eq(organizationMemberships.id, targetMembershipId),
        eq(organizationMemberships.organizationId, organization.id),
      )).limit(1);
      if (!target || !canTransferOwnership("owner", target.role as OrganizationRole, target.status as "active" | "invited" | "suspended", target.userId === request.user!.id)) {
        throw new BadRequestException("Ownership can only be transferred to another active organization member");
      }
      await tx.update(organizationMemberships).set({ role: "admin" }).where(eq(organizationMemberships.id, currentOwner.id));
      const [newOwner] = await tx.update(organizationMemberships).set({ role: "owner" })
        .where(eq(organizationMemberships.id, target.id))
        .returning({ id: organizationMemberships.id, userId: organizationMemberships.userId, role: organizationMemberships.role });
      await tx.insert(organizationAuditLogs).values({
        organizationId: organization.id, actorUserId: request.user!.id, action: "organization.ownership_transferred",
        targetMembershipId: target.id, details: { previousOwnerUserId: request.user!.id, newOwnerUserId: target.userId },
      });
      return { ownership: { previousOwnerRole: "admin", newOwner } };
    });
  }

  @Patch(":organizationId/members/:membershipId")
  @UseGuards(OrganizationAccessGuard)
  @RequireOrganizationAction("members.manage")
  async updateMember(
    @CurrentOrganization() organization: { id: string; role: string },
    @Req() request: AuthenticatedRequest,
    @Param("membershipId") membershipId: string,
    @Body() body: { role?: MemberRole; status?: "active" | "suspended" },
  ) {
    if (body.role === undefined && body.status === undefined) throw new BadRequestException("Provide a role or status change");
    if (body.role !== undefined && !(MEMBER_ROLES as readonly string[]).includes(body.role)) throw new BadRequestException("A valid non-owner member role is required");
    if (body.status !== undefined && body.status !== "active" && body.status !== "suspended") throw new BadRequestException("Status must be active or suspended");
    const [target] = await this.database.db.select().from(organizationMemberships).where(and(
      eq(organizationMemberships.id, membershipId), eq(organizationMemberships.organizationId, organization.id),
    )).limit(1);
    if (!target) throw new NotFoundException("Organization member not found");
    if (target.role === "owner") throw new BadRequestException("Owner membership cannot be changed here");
    if (target.userId === request.user!.id && body.status === "suspended") throw new BadRequestException("You cannot suspend your own membership");
    if (organization.role === "admin" && (target.role === "admin" || body.role === "admin")) {
      throw new BadRequestException("Only an owner can manage administrator memberships");
    }
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [updated] = await tx.update(organizationMemberships)
        .set({ ...(body.role ? { role: body.role as OrganizationRole } : {}), ...(body.status ? { status: body.status } : {}) })
        .where(eq(organizationMemberships.id, membershipId))
        .returning({ id: organizationMemberships.id, userId: organizationMemberships.userId, role: organizationMemberships.role, status: organizationMemberships.status });
      await tx.insert(organizationAuditLogs).values({
        organizationId: organization.id, actorUserId: request.user!.id, action: "organization.member.updated",
        targetMembershipId: membershipId,
        details: { before: { role: target.role, status: target.status }, after: { role: updated.role, status: updated.status } },
      });
      return { membership: updated };
    });
  }
}
