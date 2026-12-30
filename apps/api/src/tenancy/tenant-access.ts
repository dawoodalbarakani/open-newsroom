export const ORGANIZATION_ROLES = ["owner", "admin", "editor", "author", "viewer"] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];
export type MembershipStatus = "active" | "invited" | "suspended";
export type OrganizationAction = "organization.read" | "organization.update" | "members.read" | "members.invite" | "members.manage" | "articles.read" | "articles.create" | "articles.update_own" | "articles.update_any" | "articles.review" | "articles.publish" | "articles.delete" | "media.read" | "media.upload" | "media.attach" | "taxonomy.manage";
export interface Membership { organizationId: string; userId: string; role: OrganizationRole; status: MembershipStatus; }
const permissions: Record<OrganizationRole, ReadonlySet<OrganizationAction>> = {
  owner: new Set(["organization.read","organization.update","members.read","members.invite","members.manage","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish","articles.delete","media.read","media.upload","media.attach","taxonomy.manage"]),
  admin: new Set(["organization.read","organization.update","members.read","members.invite","members.manage","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish","articles.delete","media.read","media.upload","media.attach","taxonomy.manage"]),
  editor: new Set(["organization.read","members.read","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish","media.read","media.upload","media.attach","taxonomy.manage"]),
  author: new Set(["organization.read","articles.read","articles.create","articles.update_own","media.read","media.upload","media.attach"]),
  viewer: new Set(["organization.read","articles.read","media.read"]),
};
export function resolveOrganizationMembership(memberships: readonly Membership[], userId: string, organizationId: string): Membership | undefined {
  return memberships.find((membership) => membership.userId === userId && membership.organizationId === organizationId && membership.status === "active");
}
export function authorizeOrganizationAction(membership: Membership | undefined, action: OrganizationAction, requestedOrganizationId?: string): boolean {
  if (!membership || membership.status !== "active") return false;
  if (requestedOrganizationId && membership.organizationId !== requestedOrganizationId) return false;
  return permissions[membership.role]?.has(action) ?? false;
}
