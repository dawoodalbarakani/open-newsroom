"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { StudioNavigation } from "@/components/studio-navigation";
import { useLocale } from "@/components/locale-provider";
import { apiRequest } from "@/lib/api";
import { canManageTeamMember, canManageTeamMembers, type TeamRole, type TeamStatus } from "@/lib/team-utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowDownUp, LoaderCircle, MailPlus, RefreshCw, ShieldCheck, Users } from "lucide-react";

type TeamMember = {
  membershipId: string;
  userId: string;
  email: string;
  displayName: string;
  role: TeamRole;
  status: TeamStatus;
  joinedAt: string | null;
  createdAt: string;
};

const roleOptions: TeamRole[] = ["admin", "editor", "author", "viewer"];

export function StudioTeam() {
  const { locale, direction } = useLocale();
  const { session, organizationId, refreshSession } = useStudioSession();
  const ar = locale === "ar";
  const actorRole = session.organizations.find((organization) => organization.id === organizationId)?.role as TeamRole | undefined;
  const canManage = actorRole ? canManageTeamMembers(actorRole) : false;
  const copy = ar ? {
    kicker: "إدارة غرفة الأخبار", title: "الفريق", description: "إدارة أعضاء المؤسسة وأدوارهم وصلاحياتهم التحريرية.",
    invitationTitle: "الدعوات الواردة", accept: "قبول الدعوة", accepting: "جارٍ القبول…", accepted: "تم قبول الدعوة", inviteTitle: "دعوة عضو", email: "البريد الإلكتروني", role: "الدور", invite: "إرسال الدعوة", inviting: "جارٍ إرسال الدعوة…",
    members: "أعضاء الفريق", refresh: "تحديث", search: "ابحث بالاسم أو البريد الإلكتروني", loading: "جارٍ تحميل أعضاء الفريق…",
    empty: "لا يوجد أعضاء مطابقون", noMembers: "لم تتم إضافة أعضاء بعد.", inviteHint: "يمكن دعوة الحسابات المسجلة في Open Newsroom فقط. لا يتم إرسال بريد إلكتروني في هذه المرحلة.",
    active: "نشط", suspend: "إيقاف", activate: "إعادة التفعيل", pending: "بانتظار القبول", suspended: "موقوف",
    saveError: "تعذر تحديث العضوية", loadError: "تعذر تحميل أعضاء الفريق", inviteError: "تعذر إنشاء الدعوة",
    invited: "تم إنشاء الدعوة. على العضو قبولها بعد تسجيل الدخول.", roleUpdated: "تم تحديث الدور", statusUpdated: "تم تحديث حالة العضوية",
    permission: "تحتاج إلى صلاحية مالك أو مسؤول لإدارة العضويات.", owner: "مالك", admin: "مسؤول", editor: "محرر", author: "كاتب", viewer: "مشاهد",
    invitePending: "دعوة معلّقة", joined: "تاريخ الانضمام", saving: "جارٍ الحفظ…", currentUser: "أنت",
  } : {
    kicker: "NEWSROOM ADMINISTRATION", title: "Team", description: "Manage organization members and their editorial roles and access.",
    invitationTitle: "Incoming invitations", accept: "Accept invitation", accepting: "Accepting…", accepted: "Invitation accepted", inviteTitle: "Invite a member", email: "Email address", role: "Role", invite: "Create invitation", inviting: "Creating invitation…",
    members: "Team members", refresh: "Refresh", search: "Search by name or email", loading: "Loading team members…",
    empty: "No matching members", noMembers: "No members have been added yet.", inviteHint: "Only existing Open Newsroom accounts can be invited. Email delivery is not configured yet.",
    active: "Active", suspend: "Suspend", activate: "Reactivate", pending: "Invitation pending", suspended: "Suspended",
    saveError: "Could not update membership", loadError: "Could not load team members", inviteError: "Could not create invitation",
    invited: "Invitation created. The member must sign in and accept it.", roleUpdated: "Role updated", statusUpdated: "Membership status updated",
    permission: "Owner or administrator access is required to manage memberships.", owner: "Owner", admin: "Administrator", editor: "Editor", author: "Author", viewer: "Viewer",
    invitePending: "Pending invitation", joined: "Joined", saving: "Saving…", currentUser: "You",
  };
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamRole>("author");
  const [inviting, setInviting] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState("");
  const [acceptingInvitationId, setAcceptingInvitationId] = useState("");

  const loadMembers = useCallback(async (quiet = false) => {
    if (!organizationId) return;
    if (quiet) setRefreshing(true); else setLoading(true);
    setError("");
    try {
      const result = await apiRequest<{ members: TeamMember[] }>(`/organizations/${organizationId}/members`);
      setMembers(result.members);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.loadError);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [organizationId, copy.loadError]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return members;
    return members.filter((member) => `${member.displayName} ${member.email}`.toLocaleLowerCase().includes(normalized));
  }, [members, query]);

  async function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId || !canManage || inviting) return;
    setInviting(true); setError(""); setNotice("");
    try {
      await apiRequest(`/organizations/${organizationId}/invitations`, {
        method: "POST", body: JSON.stringify({ email: email.trim(), role: inviteRole }),
      });
      setEmail("");
      setNotice(copy.invited);
      await loadMembers(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.inviteError);
    } finally {
      setInviting(false);
    }
  }

  async function acceptInvitation(membershipId: string) {
    setAcceptingInvitationId(membershipId); setError(""); setNotice("");
    try {
      await apiRequest(`/organizations/invitations/${membershipId}/accept`, { method: "POST" });
      setNotice(copy.accepted);
      refreshSession();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.saveError);
    } finally {
      setAcceptingInvitationId("");
    }
  }

  async function updateMember(member: TeamMember, changes: { role?: TeamRole; status?: "active" | "suspended" }) {
    if (!organizationId || !actorRole || !canManageTeamMember(actorRole, session.user.id, member) || busyMemberId) return;
    setBusyMemberId(member.membershipId); setError(""); setNotice("");
    try {
      const result = await apiRequest<{ membership: { role: TeamRole; status: TeamStatus } }>(
        `/organizations/${organizationId}/members/${member.membershipId}`,
        { method: "PATCH", body: JSON.stringify(changes) },
      );
      setMembers((current) => current.map((item) => item.membershipId === member.membershipId
        ? { ...item, role: result.membership.role, status: result.membership.status }
        : item));
      setNotice(changes.role ? copy.roleUpdated : copy.statusUpdated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.saveError);
    } finally {
      setBusyMemberId("");
    }
  }

  return (
    <div className="studio-shell" dir={direction}>
      <StudioNavigation activeSection="team" />
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><span>{ar ? "مساحة العمل" : "Workspace"}</span><span>/</span><strong>{copy.title}</strong></div><Badge variant="outline">{ar ? "إدارة الأعضاء" : "Member administration"}</Badge></header>
    <main className="studio-content studio-team-page" dir={direction}>
      <div className="page-heading">
        <div><p className="studio-kicker">{copy.kicker}</p><h1>{copy.title}</h1><p>{copy.description}</p></div>
      </div>
      {error && <div className="team-feedback team-feedback-error" role="alert">{error}</div>}
      {notice && <div className="team-feedback team-feedback-success" role="status">{notice}</div>}

      {session.invitations.length > 0 && (
        <Card className="team-invite-card">
          <CardHeader><CardTitle>{copy.invitationTitle}</CardTitle></CardHeader>
          <CardContent className="team-incoming-invitations">
            {session.invitations.map((invitation) => (
              <div className="team-incoming-invitation" key={invitation.membershipId}>
                <div><strong>{invitation.organizationName}</strong><small>{copy[invitation.role as TeamRole]}</small></div>
                <Button size="sm" disabled={acceptingInvitationId === invitation.membershipId} onClick={() => void acceptInvitation(invitation.membershipId)}>
                  {acceptingInvitationId === invitation.membershipId ? copy.accepting : copy.accept}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {canManage && (
        <Card className="team-invite-card">
          <CardHeader><CardTitle>{copy.inviteTitle}</CardTitle></CardHeader>
          <CardContent>
            <form className="team-invite-form" onSubmit={inviteMember}>
              <label><span>{copy.email}</span><Input type="email" required maxLength={254} autoComplete="email" placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label><span>{copy.role}</span><select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as TeamRole)}>{roleOptions.filter((role) => actorRole === "owner" || role !== "admin").map((role) => <option key={role} value={role}>{copy[role]}</option>)}</select></label>
              <Button type="submit" disabled={inviting || !email.trim()}><MailPlus size={15} />{inviting ? copy.inviting : copy.invite}</Button>
            </form>
            <p className="team-invite-hint">{copy.inviteHint}</p>
          </CardContent>
        </Card>
      )}
      {!canManage && <div className="team-permission-note"><ShieldCheck size={16} />{copy.permission}</div>}

      <Card className="team-members-card">
        <CardHeader className="team-members-header">
          <div><CardTitle>{copy.members}</CardTitle><p>{members.length}</p></div>
          <div className="team-members-tools">
            <label className="team-search"><span className="sr-only">{copy.search}</span><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.search} /></label>
            <Button variant="outline" size="sm" disabled={refreshing} onClick={() => void loadMembers(true)}><RefreshCw size={14} className={refreshing ? "team-refreshing" : ""} />{copy.refresh}</Button>
          </div>
        </CardHeader>
        <CardContent className="team-members-content">
          {loading ? <div className="team-state"><LoaderCircle size={20} className="team-refreshing" />{copy.loading}</div> : filteredMembers.length === 0 ? <div className="team-state"><Users size={22} /><strong>{query ? copy.empty : copy.noMembers}</strong></div> : (
            <div className="team-table-wrap"><table className="team-table"><thead><tr><th>{ar ? "العضو" : "Member"}</th><th>{copy.role}</th><th>{ar ? "الحالة" : "Status"}</th><th>{ar ? "الإجراءات" : "Actions"}</th></tr></thead><tbody>
              {filteredMembers.map((member) => {
                const manageable = actorRole ? canManageTeamMember(actorRole, session.user.id, member) : false;
                const busy = busyMemberId === member.membershipId;
                return <tr key={member.membershipId}>
                  <td><strong>{member.displayName}{member.userId === session.user.id ? ` · ${copy.currentUser}` : ""}</strong><small>{member.email}</small></td>
                  <td>{manageable ? <label className="sr-only" htmlFor={`role-${member.membershipId}`}>{copy.role}: {member.displayName}</label> : null}
                    {manageable ? <select id={`role-${member.membershipId}`} value={member.role} disabled={busy} onChange={(event) => void updateMember(member, { role: event.target.value as TeamRole })}>{roleOptions.filter((role) => actorRole === "owner" || role !== "admin").map((role) => <option key={role} value={role}>{copy[role]}</option>)}</select> : <Badge variant="outline">{copy[member.role]}</Badge>}</td>
                  <td><Badge variant={member.status === "active" ? "secondary" : "outline"}>{member.status === "active" ? copy.active : member.status === "invited" ? copy.pending : copy.suspended}</Badge></td>
                  <td>{manageable && member.status !== "invited" ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void updateMember(member, { status: member.status === "active" ? "suspended" : "active" })}>{busy ? <LoaderCircle size={13} className="team-refreshing" /> : <ArrowDownUp size={13} />}{member.status === "active" ? copy.suspend : copy.activate}</Button> : member.status === "invited" ? <span className="team-pending-label">{copy.invitePending}</span> : <span className="team-pending-label">—</span>}</td>
                </tr>;
              })}
            </tbody></table></div>
          )}
        </CardContent>
      </Card>
    </main>
      </section>
    </div>
  );
}
