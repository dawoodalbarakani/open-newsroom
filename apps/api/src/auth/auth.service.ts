import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { SignJWT } from "jose";
import { compare, hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { organizationMemberships, organizations, users } from "../db/schema";

export interface RegisterInput { email: string; password: string; displayName: string; organizationName: string; organizationSlug: string; }
export interface LoginInput { email: string; password: string; }

@Injectable()
export class AuthService {
  constructor(private readonly database: DatabaseService) {}

  private jwtSecret() {
    const value = process.env.JWT_SECRET;
    if (!value || Buffer.byteLength(value) < 32) throw new Error("JWT_SECRET must be configured with at least 32 bytes");
    return new TextEncoder().encode(value);
  }

  private async issueToken(userId: string) {
    return new SignJWT({ tokenUse: "access" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(this.jwtSecret());
  }

  async register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ConflictException("A valid email address is required");
    if (input.password.length < 12) throw new ConflictException("Password must be at least 12 characters");
    if (!input.displayName.trim() || !input.organizationName.trim()) throw new ConflictException("Name and organization name are required");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.organizationSlug)) throw new ConflictException("Organization slug must use lowercase letters, numbers, and hyphens");

    const passwordHash = await hash(input.password, 12);
    try {
      const created = await this.database.db.transaction(async (tx) => {
        const [user] = await tx.insert(users).values({ email, passwordHash, displayName: input.displayName.trim() }).returning({ id: users.id, email: users.email, displayName: users.displayName });
        const [organization] = await tx.insert(organizations).values({ name: input.organizationName.trim(), slug: input.organizationSlug }).returning({ id: organizations.id, name: organizations.name, slug: organizations.slug });
        await tx.insert(organizationMemberships).values({ organizationId: organization.id, userId: user.id, role: "owner", status: "active", joinedAt: new Date() });
        return { user, organization };
      });
      return { ...created, accessToken: await this.issueToken(created.user.id), tokenType: "Bearer", expiresIn: 3600 };
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      const message = error instanceof Error ? error.message : "";
      if (message.includes("users_email_unique") || message.includes("users_email")) throw new ConflictException("An account with this email already exists");
      if (message.includes("organizations_slug_unique") || message.includes("organizations_slug")) throw new ConflictException("This organization slug is already taken");
      throw error;
    }
  }

  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();
    const [user] = await this.database.db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || user.status !== "active" || !(await compare(input.password, user.passwordHash))) throw new UnauthorizedException("Invalid email or password");
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      accessToken: await this.issueToken(user.id), tokenType: "Bearer", expiresIn: 3600,
    };
  }

  async getSession(userId: string) {
    const [user] = await this.database.db.select({
      id: users.id, email: users.email, displayName: users.displayName,
    }).from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException("Session user no longer exists");
    const memberships = await this.database.db.select({
      id: organizations.id, name: organizations.name, slug: organizations.slug, role: organizationMemberships.role,
    }).from(organizationMemberships)
      .innerJoin(organizations, eq(organizations.id, organizationMemberships.organizationId))
      .where(and(eq(organizationMemberships.userId, userId), eq(organizationMemberships.status, "active")));
    const invitations = await this.database.db.select({
      membershipId: organizationMemberships.id,
      organizationId: organizations.id,
      organizationName: organizations.name,
      role: organizationMemberships.role,
    }).from(organizationMemberships)
      .innerJoin(organizations, eq(organizations.id, organizationMemberships.organizationId))
      .where(and(eq(organizationMemberships.userId, userId), eq(organizationMemberships.status, "invited")));
    return { user, organizations: memberships, invitations };
  }
}
