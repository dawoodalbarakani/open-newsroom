export type TeamRole = "owner" | "admin" | "editor" | "author" | "viewer";
export type TeamStatus = "active" | "invited" | "suspended";
export type TeamMemberPolicy = {
  userId: string;
  role: TeamRole;
  status: TeamStatus;
};

export function canManageTeamMembers(role: TeamRole): boolean {
  return role === "owner" || role === "admin";
}

export function canManageTeamMember(actor: TeamRole, actorId: string, target: TeamMemberPolicy): boolean {
  if (!canManageTeamMembers(actor) || target.role === "owner") return false;
  if (actor === "admin" && target.role === "admin") return false;
  return actorId !== target.userId || target.status !== "active";
}

export function teamRoleLabel(role: TeamRole, locale: "en" | "ar"): string {
  const labels = {
    en: { owner: "Owner", admin: "Administrator", editor: "Editor", author: "Author", viewer: "Viewer" },
    ar: { owner: "مالك", admin: "مسؤول", editor: "محرر", author: "كاتب", viewer: "مشاهد" },
  };
  return labels[locale][role];
}

export function teamStatusLabel(status: TeamStatus, locale: "en" | "ar"): string {
  const labels = {
    en: { active: "Active", invited: "Invitation pending", suspended: "Suspended" },
    ar: { active: "نشط", invited: "بانتظار قبول الدعوة", suspended: "موقوف" },
  };
  return labels[locale][status];
}
