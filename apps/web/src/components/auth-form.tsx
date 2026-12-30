"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Globe2, LockKeyhole, Mail, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { useLocale } from "@/components/locale-provider";

type Mode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const { locale, toggleLocale } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [organizationSlug, setOrganizationSlug] = useState("");

  const isArabic = locale === "ar";
  const copy = isArabic ? {
    eyebrow: "مساحة التحرير", login: "مرحباً بعودتك", register: "أنشئ غرفة الأخبار",
    intro: "سجّل الدخول لإدارة القصص والمراجعات والنشر.", registerIntro: "أنشئ مساحة تحريرية مستقلة لفريقك.",
    email: "البريد الإلكتروني", password: "كلمة المرور", name: "اسمك", newsroom: "اسم غرفة الأخبار",
    slug: "معرّف غرفة الأخبار", submit: "تسجيل الدخول", create: "إنشاء الحساب", switchLogin: "لديك حساب بالفعل؟ سجّل الدخول",
    switchRegister: "ليس لديك حساب؟ أنشئ حساباً", secure: "جلسة آمنة عبر ملف تعريف ارتباط محمي",
    back: "العودة للموقع", toggle: "English",
  } : {
    eyebrow: "EDITORIAL WORKSPACE", login: "Welcome back", register: "Create your newsroom",
    intro: "Sign in to manage stories, reviews and publishing.", registerIntro: "Create an independent editorial workspace for your team.",
    email: "Email address", password: "Password", name: "Your name", newsroom: "Newsroom name",
    slug: "Newsroom slug", submit: "Sign in", create: "Create account", switchLogin: "Already have an account? Sign in",
    switchRegister: "New to Open Newsroom? Create an account", secure: "Secure session with a protected cookie",
    back: "Back to website", toggle: "العربية",
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "register") {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ email, password, displayName, organizationName, organizationSlug }),
        });
      } else {
        await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
      }
      router.push("/studio");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isArabic ? "تعذّر إكمال الطلب." : "Unable to complete your request."));
    } finally {
      setBusy(false);
    }
  }

  function updateOrganizationName(value: string) {
    setOrganizationName(value);
    setOrganizationSlug(value.normalize("NFKD").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  }

  return (
    <main className="auth-page" dir={isArabic ? "rtl" : "ltr"} lang={locale}>
      <div className="auth-topbar">
        <Link className="auth-brand" href="/"><span className="auth-brand-mark">N</span>Open Newsroom</Link>
        <div className="auth-top-actions">
          <Button variant="ghost" size="sm" onClick={toggleLocale}><Globe2 size={15} />{copy.toggle}</Button>
          <Link href="/" className="auth-back"><ArrowLeft size={14} />{copy.back}</Link>
        </div>
      </div>
      <div className="auth-layout">
        <section className="auth-story">
          <span className="auth-overline"><Newspaper size={14} />{copy.eyebrow}</span>
          <h1>{isArabic ? "كل قصة تستحق غرفة أخبار واضحة." : "A newsroom for stories that matter."}</h1>
          <p>{isArabic ? "منصة نشر مفتوحة تمنح فريقك ملكية المحتوى وسير عمل تحريرياً منظماً." : "An open publishing platform that gives your team ownership of its content and a thoughtful editorial workflow."}</p>
          <div className="auth-story-note"><span />{copy.secure}</div>
        </section>
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-tabs" role="tablist" aria-label={isArabic ? "نوع الحساب" : "Account access"}>
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>{isArabic ? "تسجيل الدخول" : "Sign in"}</button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "selected" : ""} onClick={() => { setMode("register"); setError(""); }}>{isArabic ? "حساب جديد" : "Create account"}</button>
          </div>
          <div className="auth-heading">
            <span className="auth-kicker">{copy.eyebrow}</span>
            <h2 id="auth-title">{mode === "login" ? copy.login : copy.register}</h2>
            <p>{mode === "login" ? copy.intro : copy.registerIntro}</p>
          </div>
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && <>
              <label>{copy.name}<Input autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required maxLength={120} /></label>
              <label>{copy.newsroom}<Input value={organizationName} onChange={(event) => updateOrganizationName(event.target.value)} required maxLength={120} /></label>
              <label>{copy.slug}<Input value={organizationSlug} onChange={(event) => setOrganizationSlug(event.target.value)} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} dir="ltr" /></label>
            </>}
            <label><span className="auth-label-icon"><Mail size={14} />{copy.email}</span><Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} dir="ltr" /></label>
            <label><span className="auth-label-icon"><LockKeyhole size={14} />{copy.password}</span><Input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={mode === "register" ? 12 : 1} /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <Button type="submit" className="auth-submit" disabled={busy}>{busy ? (isArabic ? "جارٍ المعالجة…" : "Please wait…") : mode === "login" ? copy.submit : copy.create}{isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}</Button>
          </form>
          <p className="auth-switch">{mode === "login" ? copy.switchRegister : copy.switchLogin} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? (isArabic ? "إنشاء حساب" : "Create one") : (isArabic ? "تسجيل الدخول" : "Sign in")}</button></p>
          <p className="auth-footnote"><LockKeyhole size={12} />{copy.secure}</p>
        </section>
      </div>
      <footer className="auth-footer"><span>OPEN NEWSROOM · EDITORIAL STUDIO</span><span>Open source publishing, on your terms.</span></footer>
    </main>
  );
}
