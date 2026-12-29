"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Globe2 } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { apiRequest } from "@/lib/api";

type Organization = { id: string; name: string; slug: string; role: string };
type StudioSession = {
  user: { id: string; email: string; displayName: string };
  organizations: Organization[];
};
type StudioSessionContextValue = {
  session: StudioSession;
  organizationId: string;
  setOrganizationId: (id: string) => void;
};
const StudioSessionContext = createContext<StudioSessionContextValue | null>(null);

export function useStudioSession() {
  const value = useContext(StudioSessionContext);
  if (!value) throw new Error("useStudioSession must be used inside StudioAuthGate");
  return value;
}

export function StudioAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { locale, toggleLocale } = useLocale();
  const ar = locale === "ar";
  const copy = ar ? { loading: "جارٍ تحميل غرفة الأخبار…", connect: "تعذّر الاتصال بغرفة الأخبار", retry: "إعادة المحاولة", noMembership: "لا توجد عضوية نشطة في غرفة الأخبار", noMembershipHint: "تم تسجيل الدخول، لكن الحساب لا يملك عضوية نشطة في أي مؤسسة تحريرية.", newsroom: "غرفة الأخبار", activeNewsroom: "غرفة الأخبار النشطة", signOut: "تسجيل الخروج" } : { loading: "Loading your newsroom…", connect: "We couldn’t connect to your newsroom", retry: "Try again", noMembership: "No active newsroom membership", noMembershipHint: "Your account is signed in, but it does not have an active organization.", newsroom: "Newsroom", activeNewsroom: "Active newsroom", signOut: "Sign out" };
  const [session, setSession] = useState<StudioSession | null>(null);
  const [organizationId, setOrganizationId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      setLoading(true);
      setError("");
      try {
        const result = await apiRequest<StudioSession>("/auth/session");
        if (!active) return;
        setSession(result);
        setOrganizationId((current) => result.organizations.some((organization) => organization.id === current)
          ? current
          : result.organizations[0]?.id ?? "");
      } catch (cause) {
        if (!active) return;
        const message = cause instanceof Error ? cause.message : "Unable to load your session";
        if (message.includes("(401)")) {
          router.replace("/studio/login");
          return;
        }
        setError(message);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSession();
    return () => { active = false; };
  }, [attempt, router]);

  async function signOut() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      router.replace("/studio/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign out");
    }
  }

  if (loading) return <main className="studio-auth-state" aria-live="polite" dir={ar ? "rtl" : "ltr"}><span className="studio-auth-spinner" /><p>{copy.loading}</p></main>;
  if (error) return <main className="studio-auth-state" role="alert" dir={ar ? "rtl" : "ltr"}><strong>{copy.connect}</strong><p>{error}</p><Button onClick={() => setAttempt((value) => value + 1)}>{copy.retry}</Button></main>;
  if (!session) return null;
  if (!session.organizations.length) return <main className="studio-auth-state" dir={ar ? "rtl" : "ltr"}><strong>{copy.noMembership}</strong><p>{copy.noMembershipHint}</p><Button onClick={signOut} variant="outline">{copy.signOut}</Button></main>;

  return (
    <StudioSessionContext.Provider value={{ session, organizationId, setOrganizationId }}>
      <div className="studio-session-bar">
        <div><span className="studio-session-avatar">{session.user.displayName.slice(0, 1).toUpperCase()}</span><span><strong>{session.user.displayName}</strong><small>{session.user.email}</small></span></div>
        <label>{locale === "ar" ? "غرفة الأخبار" : "Newsroom"}
          <select aria-label="Active newsroom" value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>
            {session.organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name} · {organization.role}</option>)}
          </select>
        </label>
        <Button variant="ghost" size="sm" onClick={toggleLocale}><Globe2 size={14} />{locale === "ar" ? "English" : "العربية"}</Button>
        <Button variant="ghost" size="sm" onClick={signOut}>{copy.signOut}</Button>
      </div>
      {children}
    </StudioSessionContext.Provider>
  );
}
