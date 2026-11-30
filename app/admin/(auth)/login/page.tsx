
"use client";

import {
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Globe2,
  Sparkles,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { adminLogin } from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();

  const pageRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locale, setLocale] = useState("en");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.fromTo(
        ".login-image",
        { scale: 1.13, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.5 },
      )
        .fromTo(
          ".image-copy",
          { y: 35, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.15 },
          "-=0.7",
        )
        .fromTo(
          ".login-card",
          { y: 35, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.9 },
          "-=0.65",
        )
        .fromTo(
          ".form-element",
          { y: 15, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.09 },
          "-=0.4",
        );

      gsap.to(".ambient-glow", {
        y: -18,
        x: 12,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const translations = {
    en: {
      title: "Welcome back",
      subtitle: "Your journey starts here.",
      description: "Sign in to manage your travel operations.",
      identifier: "Email or username",
      identifierPlaceholder: "Enter your email or username",
      password: "Password",
      passwordPlaceholder: "Enter your password",
      remember: "Remember me",
      forgot: "Forgot password?",
      submit: "Access dashboard",
      secure: "Secure administrator access",
      tagline: "Every journey tells a story.",
      imageText: "Crafting unforgettable journeys across the world.",
      panel: "ADMINISTRATION PORTAL",
    },
    ur: {
      title: "خوش آمدید",
      subtitle: "آپ کا سفر یہاں سے شروع ہوتا ہے۔",
      description: "اپنے سفری امور کا انتظام کرنے کے لیے سائن اِن کریں۔",
      identifier: "ای میل یا صارف نام",
      identifierPlaceholder: "اپنا ای میل یا صارف نام درج کریں",
      password: "پاس ورڈ",
      passwordPlaceholder: "اپنا پاس ورڈ درج کریں",
      remember: "مجھے یاد رکھیں",
      forgot: "پاس ورڈ بھول گئے؟",
      submit: "ڈیش بورڈ کھولیں",
      secure: "محفوظ ایڈمن رسائی",
      tagline: "ہر سفر ایک کہانی ہے۔",
      imageText: "دنیا بھر میں یادگار سفر تخلیق کرنا۔",
      panel: "ایڈمن پورٹل",
    },
    ar: {
      title: "مرحباً بعودتك",
      subtitle: "رحلتك تبدأ من هنا.",
      description: "سجّل الدخول لإدارة عمليات السفر.",
      identifier: "البريد الإلكتروني أو اسم المستخدم",
      identifierPlaceholder: "أدخل بريدك الإلكتروني أو اسم المستخدم",
      password: "كلمة المرور",
      passwordPlaceholder: "أدخل كلمة المرور",
      remember: "تذكرني",
      forgot: "نسيت كلمة المرور؟",
      submit: "الدخول إلى لوحة التحكم",
      secure: "دخول آمن للمسؤولين",
      tagline: "كل رحلة تروي قصة.",
      imageText: "نصنع رحلات لا تُنسى حول العالم.",
      panel: "بوابة الإدارة",
    },
  };

  const t = translations[locale as keyof typeof translations];
  const rtl = locale !== "en";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await adminLogin(identifier, password);
      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      ref={pageRef}
      dir={rtl ? "rtl" : "ltr"}
      className="relative min-h-screen overflow-hidden bg-[#080d19] text-white"
    >
      <div className="ambient-glow pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">

        {/* Travel image panel */}
        <section
          ref={imageRef}
          className="relative hidden min-h-screen overflow-hidden lg:block"
        >
          <div
            className="login-image absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/a_wide_cinematic_landscape_at_sunrise_sunset_with.png')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#050b17] via-[#07111c]/35 to-[#07111c]/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#080d19]/40" />

          <div className="relative z-10 flex min-h-screen flex-col justify-between p-12 xl:p-16">

            <div className="image-copy flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl">
                <Sparkles size={23} className="text-amber-300" />
              </div>

              <div>
                <p className="text-lg font-bold tracking-[0.18em]">
                  SAFARNAMA
                </p>
                <p className="text-[10px] tracking-[0.35em] text-white/60">
                  TOURS & TRAVELS
                </p>
              </div>
            </div>

            <div className="max-w-xl pb-8">
              <div className="image-copy mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-amber-300" />
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
                  Discover · Explore · Experience
                </span>
              </div>

              <h2 className="image-copy text-5xl font-semibold leading-[1.15] tracking-tight xl:text-6xl">
                {t.tagline}
              </h2>

              <p className="image-copy mt-6 max-w-md text-base leading-8 text-white/75">
                {t.imageText}
              </p>

              <div className="image-copy mt-10 flex items-center gap-3">
                <div className="h-1 w-12 rounded-full bg-amber-300" />
                <div className="h-1 w-5 rounded-full bg-white/40" />
                <div className="h-1 w-5 rounded-full bg-white/40" />
              </div>
            </div>

            <p className="image-copy text-xs tracking-wide text-white/45">
              © {new Date().getFullYear()} Safarnama Tours. Explore beyond boundaries.
            </p>
          </div>
        </section>

        {/* Login panel */}
        <section className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-20">

          <div className="ambient-glow pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-[110px]" />

          <div className="login-card relative z-10 w-full max-w-[440px]">

            {/* Language selector */}
            <div className="form-element mb-12 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Globe2 size={15} />
                <span>Language</span>
              </div>

              <select
                aria-label="Select language"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#111c2d] px-3 py-2 text-xs text-slate-200 outline-none transition hover:border-blue-400/50 focus:border-blue-400"
              >
                <option value="en">English</option>
                <option value="ur">اردو</option>
                <option value="ar">العربية</option>
              </select>
            </div>

            {/* Heading */}
            <div className="form-element mb-9">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400 shadow-xl shadow-blue-950/30">
                <ShieldCheck size={29} />
              </div>

              <p className="mb-3 text-[10px] font-bold tracking-[0.32em] text-blue-400">
                {t.panel}
              </p>

              <h1 className="text-4xl font-semibold tracking-tight sm:text-[42px]">
                {t.title}
              </h1>

              <p className="mt-3 text-sm text-slate-400">
                {t.subtitle}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {t.description}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="form-element">
                <label
                  htmlFor="identifier"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  {t.identifier}
                </label>

                <input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.identifierPlaceholder}
                  className="h-14 w-full rounded-xl border border-white/[0.09] bg-[#101827]/80 px-4 text-sm text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="form-element">
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  {t.password}
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="h-14 w-full rounded-xl border border-white/[0.09] bg-[#101827]/80 px-4 pr-12 text-sm text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-element flex flex-wrap items-center justify-between gap-3 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-400">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-[#101827] accent-blue-500"
                  />
                  {t.remember}
                </label>

                <span className="text-slate-600">
                  {t.forgot}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="form-element rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !identifier.trim() || !password}
                className="form-element group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-blue-900/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <>
                    {t.submit}
                    <ArrowRight
                      size={17}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Security footer */}
            <div className="form-element mt-9 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-7 text-xs text-slate-500">
              <LockKeyhole size={14} className="text-blue-400" />
              {t.secure}
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
