import { describe, expect, it } from "vitest";
import { authorizeOrganizationAction, resolveOrganizationMembership, type Membership, type OrganizationAction } from "./tenant-access";

const memberships: Membership[] = [
  { organizationId: "org-alpha", userId: "user-1", role: "owner", status: "active" },
  { organizationId: "org-beta", userId: "user-1", role: "author", status: "active" },
  { organizationId: "org-paused", userId: "user-1", role: "editor", status: "suspended" },
];

describe("resolveOrganizationMembership", () => {
  it("resolves only an active membership for the requested organization and actor", () => {
    expect(resolveOrganizationMembership(memberships, "user-1", "org-beta")?.role).toBe("author");
    expect(resolveOrganizationMembership(memberships, "user-1", "org-paused")).toBeUndefined();
    expect(resolveOrganizationMembership(memberships, "user-2", "org-alpha")).toBeUndefined();
  });
});

describe("authorizeOrganizationAction", () => {
  it.each([
    ["owner", "members.manage", true],
    ["admin", "members.manage", true],
    ["editor", "articles.publish", true],
    ["author", "articles.create", true],
    ["author", "articles.publish", false],
    ["viewer", "articles.read", true],
    ["viewer", "articles.create", false],
  ] as const)("applies the %s role to %s", (role, action, allowed) => {
    expect(authorizeOrganizationAction({ organizationId: "org-1", userId: "user-1", role, status: "active" }, action as OrganizationAction)).toBe(allowed);
  });

  it("denies access when the membership belongs to a different organization", () => {
    expect(authorizeOrganizationAction({ organizationId: "org-alpha", userId: "user-1", role: "owner", status: "active" }, "articles.read", "org-beta")).toBe(false);
  });

  it("denies every action for suspended memberships", () => {
    expect(authorizeOrganizationAction({ organizationId: "org-1", userId: "user-1", role: "owner", status: "suspended" }, "members.manage")).toBe(false);
  });
});

describe("organization media permissions", () => {
  it.each(["owner", "admin", "editor", "author"] as const)("allows %s to read, upload and attach media", (role) => {
    const member = { organizationId: "org-1", userId: "user-1", role, status: "active" as const };
    expect(authorizeOrganizationAction(member, "media.read", "org-1")).toBe(true);
    expect(authorizeOrganizationAction(member, "media.upload", "org-1")).toBe(true);
    expect(authorizeOrganizationAction(member, "media.attach", "org-1")).toBe(true);
  });

  it("allows viewers to read media but not upload or attach it", () => {
    const member = { organizationId: "org-1", userId: "user-1", role: "viewer" as const, status: "active" as const };
    expect(authorizeOrganizationAction(member, "media.read", "org-1")).toBe(true);
    expect(authorizeOrganizationAction(member, "media.upload", "org-1")).toBe(false);
    expect(authorizeOrganizationAction(member, "media.attach", "org-1")).toBe(false);
  });
});
