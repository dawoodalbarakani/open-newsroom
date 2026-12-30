import { describe, expect, it } from "vitest";
import { canManageTeamMember, canManageTeamMembers, teamRoleLabel, teamStatusLabel } from "./team-utils";

describe("team member permissions", () => {
  it("allows only owners and administrators to manage membership", () => {
    expect(canManageTeamMembers("owner")).toBe(true);
    expect(canManageTeamMembers("admin")).toBe(true);
    expect(canManageTeamMembers("editor")).toBe(false);
    expect(canManageTeamMembers("author")).toBe(false);
    expect(canManageTeamMembers("viewer")).toBe(false);
  });

  it("prevents administrators from changing another administrator", () => {
    expect(canManageTeamMember("admin", "actor", { userId: "target", role: "admin", status: "active" })).toBe(false);
  });

  it("prevents every role from changing an owner membership", () => {
    expect(canManageTeamMember("owner", "actor", { userId: "target", role: "owner", status: "active" })).toBe(false);
  });

  it("prevents an administrator from suspending their own active membership", () => {
    expect(canManageTeamMember("admin", "actor", { userId: "actor", role: "admin", status: "active" })).toBe(false);
  });

  it("allows an owner to manage non-owner memberships", () => {
    expect(canManageTeamMember("owner", "owner-id", { userId: "author-id", role: "author", status: "active" })).toBe(true);
  });

  it("localizes roles and membership statuses", () => {
    expect(teamRoleLabel("editor", "ar")).toBe("محرر");
    expect(teamStatusLabel("invited", "en")).toBe("Invitation pending");
  });
});
