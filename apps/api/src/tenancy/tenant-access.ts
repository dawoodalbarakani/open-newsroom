export const ORGANIZATION_ROLES = ["owner", "admin", "editor", "author", "viewer"] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];
export type MembershipStatus = "active" | "invited" | "suspended";
export type OrganizationAction = "organization.read" | "organization.update" | "members.read" | "members.invite" | "members.manage" | "audit.read" | "articles.read" | "articles.create" | "articles.update_own" | "articles.update_any" | "articles.review" | "articles.publish" | "articles.delete";
export interface Membership { organizationId: string; userId: string; role: OrganizationRole; status: MembershipStatus; }
const permissions: Record<OrganizationRole, ReadonlySet<OrganizationAction>> = {
  owner: new Set(["organization.read","organization.update","members.read","members.invite","members.manage","audit.read","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish","articles.delete"]),
  admin: new Set(["organization.read","organization.update","members.read","members.invite","members.manage","audit.read","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish","articles.delete"]),
  editor: new Set(["organization.read","members.read","articles.read","articles.create","articles.update_own","articles.update_any","articles.review","articles.publish"]),
  author: new Set(["organization.read","articles.read","articles.create","articles.update_own"]),
  viewer: new Set(["organization.read","articles.read"]),
};
export function resolveOrganizationMembership(memberships: readonly Membership[], userId: string, organizationId: string): Membership | undefined {
  return memberships.find((membership) => membership.userId === userId && membership.organizationId === organizationId && membership.status === "active");
}
export function authorizeOrganizationAction(membership: Membership | undefined, action: OrganizationAction, requestedOrganizationId?: string): boolean {
  if (!membership || membership.status !== "active") return false;
  if (requestedOrganizationId && membership.organizationId !== requestedOrganizationId) return false;
  return permissions[membership.role]?.has(action) ?? false;
}

export function canTransferOwnership(
  actorRole: OrganizationRole,
  targetRole: OrganizationRole,
  targetStatus: MembershipStatus,
  isSameUser: boolean,
): boolean {
  return actorRole === "owner" && targetStatus === "active" && targetRole !== "owner" && !isSameUser;
}
