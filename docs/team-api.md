# Organization membership and team API

All endpoints require an authenticated session. Organization-scoped endpoints additionally require an active membership and enforce the role policy in the API.

## Endpoints

| Method | Path | Permission | Behavior |
|---|---|---|---|
| GET | `/api/organizations/:organizationId/members` | `members.read` | List members, roles, statuses and join dates |
| POST | `/api/organizations/:organizationId/invitations` | `members.invite` | Invite an existing Open Newsroom account by email |
| PATCH | `/api/organizations/:organizationId/members/:membershipId` | `members.manage` | Change a non-owner member role or active/suspended status |
| POST | `/api/organizations/invitations/:membershipId/accept` | Authenticated invitee | Accept an invitation belonging to the current user |

## Role policy

- Owners and administrators can invite members and manage non-owner memberships.
- Only owners can invite or promote another administrator.
- Administrators cannot change another administrator's membership.
- Editors can read the team roster but cannot invite or change memberships.
- Authors and viewers do not have team roster access.
- Owner memberships cannot be changed through the member-management endpoint.
- A member cannot suspend their own active membership.

## Invitation lifecycle and current limitations

Invitations are currently limited to email addresses that already belong to registered accounts. Creating an invitation stores an `invited` membership; no email delivery provider is configured. The invited user must authenticate and accept the membership before it becomes active. Pending invitations are returned in the authenticated session and can be accepted from the Studio access screen or Team workspace. Expiring/revocable invitation tokens, email delivery, audit events and rate limiting remain follow-up work.

## Studio integration

The Team workspace loads the active organization's member roster, filters by display name/email, creates invitations, accepts incoming invitations, and supports role and status changes for actors whose current membership permits those operations. Accounts with no active organization can accept a pending invitation from the Studio access screen. The UI hides disallowed controls for usability; the API guard and controller remain the authorization boundary.
