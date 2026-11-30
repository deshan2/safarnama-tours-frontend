"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  CalendarCheck,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  FileCheck,
  Globe2,
  Image,
  Languages,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Newspaper,
  Package,
  PanelsTopLeft,
  Search,
  Settings,
  ShieldCheck,
  Star,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { adminLogout, getAdminAccessToken } from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";

const translations: Record<Locale, Record<string, string>> = {
  en: {
    dashboard: "Dashboard",
    destinations: "Destinations",
    packages: "Tour packages",
    pricing: "Pricing & availability",
    bookings: "Bookings",
    payments: "Payments & refunds",
    customers: "Customers",
    enquiries: "Enquiries & leads",
    guides: "Tour guides",
    blog: "Blog & CMS",
    pages: "Pages & banners",
    reviews: "Reviews",
    coupons: "Coupons & offers",
    visa: "Visa tracking",
    translations: "Translations",
    staff: "Staff & roles",
    reports: "Reports",
    notifications: "Notifications",
    media: "Media library",
    settings: "Settings",
    activity: "Activity logs",
    overview: "OVERVIEW",
    management: "MANAGEMENT",
    content: "CONTENT",
    system: "SYSTEM",
    search: "Search anything...",
    welcome: "Welcome back",
    subtitle: "Here is what is happening with your travel business.",
    admin: "ADMIN PORTAL",
    collapse: "Collapse sidebar",
    logout: "Sign out",
    language: "Language",
    profile: "Administrator",
  },

  ur: {
    dashboard: "ڈیش بورڈ",
    destinations: "سیاحتی مقامات",
    packages: "ٹور پیکجز",
    pricing: "قیمتیں اور دستیابی",
    bookings: "بکنگز",
    payments: "ادائیگیاں اور واپسی",
    customers: "صارفین",
    enquiries: "استفسارات اور لیڈز",
    guides: "ٹور گائیڈز",
    blog: "بلاگ اور CMS",
    pages: "صفحات اور بینرز",
    reviews: "جائزے",
    coupons: "کوپن اور آفرز",
    visa: "ویزا ٹریکنگ",
    translations: "ترجمے",
    staff: "عملہ اور کردار",
    reports: "رپورٹس",
    notifications: "اطلاعات",
    media: "میڈیا لائبریری",
    settings: "ترتیبات",
    activity: "سرگرمی لاگز",
    overview: "جائزہ",
    management: "انتظام",
    content: "مواد",
    system: "سسٹم",
    search: "تلاش کریں...",
    welcome: "خوش آمدید",
    subtitle: "آپ کے سفری کاروبار کی تازہ صورتحال",
    admin: "ایڈمن پورٹل",
    collapse: "سائیڈبار بند کریں",
    logout: "لاگ آؤٹ",
    language: "زبان",
    profile: "ایڈمنسٹریٹر",
  },
  ar: {
    dashboard: "لوحة التحكم",
    destinations: "الوجهات",
    packages: "الباقات السياحية",
    pricing: "الأسعار والتوافر",
    bookings: "الحجوزات",
    payments: "المدفوعات والاسترداد",
    customers: "العملاء",
    enquiries: "الاستفسارات والعملاء المحتملون",
    guides: "المرشدون السياحيون",
    blog: "المدونة ونظام المحتوى",
    pages: "الصفحات واللافتات",
    reviews: "التقييمات",
    coupons: "القسائم والعروض",
    visa: "متابعة التأشيرات",
    translations: "الترجمات",
    staff: "الموظفون والأدوار",
    reports: "التقارير",
    notifications: "الإشعارات",
    media: "مكتبة الوسائط",
    settings: "الإعدادات",
    activity: "سجل النشاط",
    overview: "نظرة عامة",
    management: "الإدارة",
    content: "المحتوى",
    system: "النظام",
    search: "ابحث هنا...",
    welcome: "مرحباً بعودتك",
    subtitle: "إليك آخر مستجدات أعمال السفر الخاصة بك",
    admin: "بوابة الإدارة",
    collapse: "طي الشريط الجانبي",
    logout: "تسجيل الخروج",
    language: "اللغة",
    profile: "المسؤول",
  },
};

const navigation = [
  {
    key: "dashboard",
    href: "/admin",
    permission: "dashboard.view",
    icon: LayoutDashboard,
    group: "overview",
  },
  {
    key: "destinations",
    href: "/admin/destinations",
    permission: "destinations.view",
    icon: MapPin,
    group: "management",
  },
  {
    key: "packages",
    href: "/admin/packages",
    permission: "tour_packages.view",
    icon: Package,
    group: "management",
  },
  {
    key: "pricing",
    href: "/admin/pricing",
    permission: "pricing_availability.view",
    icon: CalendarCheck,
    group: "management",
  },
  {
    key: "bookings",
    href: "/admin/bookings",
    permission: "bookings.view",
    icon: Compass,
    group: "management",
  },
  {
    key: "payments",
    href: "/admin/payments",
    permission: "payments_refunds.view",
    icon: CreditCard,
    group: "management",
  },
  {
    key: "customers",
    href: "/admin/customers",
    permission: "customers.view",
    icon: Users,
    group: "management",
  },
  {
    key: "enquiries",
    href: "/admin/enquiries",
    permission: "enquiries_leads.view",
    icon: MessageSquare,
    group: "management",
  },
  {
    key: "guides",
    href: "/admin/guides",
    permission: "tour_guides.view",
    icon: Users,
    group: "management",
  },
  {
    key: "blog",
    href: "/admin/blog",
    permission: "blog_cms.view",
    icon: Newspaper,
    group: "content",
  },
  {
    key: "pages",
    href: "/admin/pages",
    permission: "pages_banners.view",
    icon: PanelsTopLeft,
    group: "content",
  },
  {
    key: "reviews",
    href: "/admin/reviews",
    permission: "reviews.view",
    icon: Star,
    group: "content",
  },
  {
    key: "coupons",
    href: "/admin/coupons",
    permission: "coupons_offers.view",
    icon: TicketPercent,
    group: "content",
  },
  {
    key: "visa",
    href: "/admin/visa",
    permission: "visa_tracking.view",
    icon: FileCheck,
    group: "management",
  },
  {
    key: "translations",
    href: "/admin/translations",
    permission: "translations.view",
    icon: Languages,
    group: "content",
  },
  {
    key: "staff",
    href: "/admin/staff",
    permission: "staff_roles.view",
    icon: ShieldCheck,
    group: "system",
  },
  {
    key: "reports",
    href: "/admin/reports",
    permission: "reports.view",
    icon: ChartNoAxesCombined,
    group: "system",
  },
  {
    key: "notifications",
    href: "/admin/notifications",
    permission: "notifications_templates.view",
    icon: Bell,
    group: "system",
  },
  {
    key: "media",
    href: "/admin/media",
    permission: "media_library.view",
    icon: Image,
    group: "content",
  },
  {
    key: "settings",
    href: "/admin/settings",
    permission: "settings.view",
    icon: Settings,
    group: "system",
  },
  {
    key: "activity",
    href: "/admin/activity",
    permission: "activity_logs.view",
    icon: Activity,
    group: "system",
  },
] as const;

function readPermissions(): string[] {
  const token = getAdminAccessToken();
  if (!token) return [];

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));

    const permissions = Array.isArray(parsed.permissions)
      ? parsed.permissions
      : [];

    if (Array.isArray(parsed.roles) && parsed.roles.includes("Super Admin")) {
      return [...new Set([...permissions, "*"])];
    }

    return permissions;
  } catch {
    return [];
  }
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>("en");
  const [loggingOut, setLoggingOut] = useState(false);

  const permissions = useMemo(() => readPermissions(), []);
  const t = translations[locale];
  const isRtl = locale !== "en";

  const visibleNavigation = navigation.filter(
    (item) =>
      permissions.includes(item.permission) ||
      permissions.includes("*") ||
      (permissions.includes("settings.*") &&
        item.group === "system" &&
        item.key === "settings"),
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [locale, isRtl]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-admin-enter]",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power2.out" },
      );
    });

    return () => ctx.revert();
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await adminLogout();
      router.replace("/admin/login");
    } finally {
      setLoggingOut(false);
    }
  }

  const groups = ["overview", "management", "content", "system"] as const;

  return (
    <div
      className="admin-theme min-h-screen bg-[#080d19] text-slate-100"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 z-50 flex flex-col border-slate-800/80 bg-[#0b1220] transition-all duration-300",
          isRtl ? "right-0 border-l" : "left-0 border-r",
          collapsed ? "w-[82px]" : "w-[270px]",
          mobileOpen
            ? "translate-x-0"
            : isRtl
              ? "translate-x-full lg:translate-x-0"
              : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-slate-800/80 px-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-950/60">
            <Compass size={22} className="text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[15px] font-bold tracking-[0.16em] text-white">
                SAFARNAMA
              </p>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[0.28em] text-blue-400">
                {t.admin}
              </p>
            </div>
          )}
          <button
            onClick={() => setMobileOpen(false)}
            className="ms-auto rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="admin-scrollbar flex-1 overflow-y-auto px-3 py-5">
          {groups.map((group) => {
            const items = visibleNavigation.filter(
              (item) => item.group === group,
            );
            if (!items.length) return null;

            return (
              <div key={group} className="mb-6">
                {!collapsed && (
                  <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    {t[group]}
                  </p>
                )}
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        title={collapsed ? t[item.key] : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={[
                          "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all",
                          active
                            ? "bg-blue-600/15 text-blue-300 ring-1 ring-inset ring-blue-500/20"
                            : "text-slate-400 hover:bg-slate-800/75 hover:text-white",
                        ].join(" ")}
                      >
                        {active && (
                          <span
                            className={`absolute ${isRtl ? "right-0" : "left-0"} top-2 bottom-2 w-[3px] rounded-full bg-blue-400`}
                          />
                        )}
                        <Icon
                          size={18}
                          className={`shrink-0 ${active ? "text-blue-400" : "text-slate-500 group-hover:text-slate-200"}`}
                        />
                        {!collapsed && (
                          <span className="truncate">{t[item.key]}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-slate-800/80 p-3">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
          >
            <LogOut size={18} />
            {!collapsed && (
              <span>{loggingOut ? "Signing out..." : t.logout}</span>
            )}
          </button>
        </div>
      </aside>

      <div
        className={`min-h-screen transition-[margin] duration-300 ${isRtl ? (collapsed ? "lg:mr-[82px]" : "lg:mr-[270px]") : collapsed ? "lg:ml-[82px]" : "lg:ml-[270px]"}`}
      >
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0b1220]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-700/70 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-xl border border-slate-700/70 p-2 text-slate-400 hover:bg-slate-800 lg:block"
              aria-label={t.collapse}
            >
              {collapsed ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </button>
            <div className="hidden h-9 items-center gap-2 rounded-xl border border-slate-800 bg-[#080d19] px-3 sm:flex sm:w-[230px] lg:w-[280px]">
              <Search size={16} className="shrink-0 text-slate-500" />
              <input
                aria-label={t.search}
                placeholder={t.search}
                className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
              />
              <kbd className="rounded border border-slate-700 px-1.5 py-0.5 text-[9px] text-slate-500">
                ⌘ K
              </kbd>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <label className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-700/70 bg-[#101a2b] px-2.5 text-xs text-slate-300">
              <Globe2 size={15} className="text-blue-400" />
              <select
                aria-label={t.language}
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="max-w-[78px] bg-transparent outline-none"
              >
                <option className="bg-[#101a2b]" value="en">
                  English
                </option>
                <option className="bg-[#101a2b]" value="ur">
                  اردو
                </option>
                <option className="bg-[#101a2b]" value="ar">
                  العربية
                </option>
              </select>
            </label>

            <div className="relative rounded-xl border border-slate-700/70 p-2 text-slate-400">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 ring-2 ring-[#0b1220]" />
            </div>

            <div className="flex items-center gap-2.5 border-s border-slate-800 ps-3 sm:ps-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-600 to-slate-800 text-xs font-bold text-white">
                SA
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-200">
                  {t.profile}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Safarnama Tours
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <div data-admin-enter className="mb-7">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-blue-400">
              {t.admin}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
              {t.welcome}
            </h1>
            <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
          </div>
          <div data-admin-enter>{children}</div>
        </main>
      </div>
    </div>
  );
}
