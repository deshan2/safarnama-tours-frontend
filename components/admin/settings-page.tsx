"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Settings,
  Globe,
  CalendarDays,
  Bell,
  Mail,
  Coins,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
  Database,
  LockKeyhole,
  SlidersHorizontal,
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";

type SettingRecord = {
  id: string;
  key: string;
  value: unknown;
  group?: string | null;
  description?: string | null;
  isPublic?: boolean;
  updatedAt?: string;
};

type Section = {
  id: string;
  title: string;
  description: string;
  icon: typeof Settings;
  keywords: string[];
};

const sections: Section[] = [
  {
    id: "general",
    title: "General",
    description: "Core website and business configuration",
    icon: Settings,
    keywords: ["general", "website", "business", "company", "site"],
  },
  {
    id: "booking",
    title: "Booking",
    description: "Booking rules and reservation preferences",
    icon: CalendarDays,
    keywords: ["booking", "reservation", "tour", "departure"],
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Communication and notification preferences",
    icon: Bell,
    keywords: ["notification", "email", "sms", "alert"],
  },
  {
    id: "localization",
    title: "Localization & Currency",
    description: "Language, regional and currency configuration",
    icon: Globe,
    keywords: ["localization", "language", "currency", "region", "timezone"],
  },
  {
    id: "contact",
    title: "Contact & Communication",
    description: "Business contact and communication details",
    icon: Mail,
    keywords: ["contact", "communication", "email", "phone", "social"],
  },
];

const copy: Record<Locale, Record<string, string>> = {
  en: {
    title: "System Settings",
    subtitle: "Manage and review your Safarnama platform configuration.",
    overview: "Configuration overview",
    all: "All settings",
    search: "Search settings...",
    refresh: "Refresh",
    loading: "Loading settings...",
    loaded: "Settings loaded",
    emptyTitle: "No settings have been configured yet",
    emptyDescription:
      "The settings API returned no records. Configuration values will appear here when they are available from the backend.",
    unavailable: "Read-only API",
    unavailableDescription:
      "The current backend provides a settings read endpoint only. Create and update endpoints are not available, so changes cannot be saved from this page.",
    records: "Records",
    public: "Public",
    private: "Private",
    key: "Setting key",
    value: "Value",
    group: "Group",
    description: "Description",
    updated: "Last updated",
    noResults: "No settings match your search.",
    retry: "Try again",
    accessDenied: "You do not have permission to view system settings.",
    loadError: "Unable to load settings from the server.",
    currency: "Currency",
    database: "Database connected",
    apiStatus: "API status",
    readOnly: "Read only",
    noDescription: "No description provided",
    true: "Yes",
    false: "No",
  },
  ur: {
    title: "سسٹم کی ترتیبات",
    subtitle: "Safarnama پلیٹ فارم کی ترتیبات دیکھیں۔",
    overview: "ترتیبات کا جائزہ",
    all: "تمام ترتیبات",
    search: "ترتیبات تلاش کریں...",
    refresh: "تازہ کریں",
    loading: "ترتیبات لوڈ ہو رہی ہیں...",
    loaded: "ترتیبات لوڈ ہو گئیں",
    emptyTitle: "ابھی کوئی ترتیبات موجود نہیں",
    emptyDescription: "سرور سے کوئی ترتیبات موصول نہیں ہوئیں۔",
    unavailable: "صرف پڑھنے کی سہولت",
    unavailableDescription: "فی الحال سرور پر ترتیبات تبدیل کرنے کی سہولت موجود نہیں۔",
    records: "ریکارڈز",
    public: "عوامی",
    private: "نجی",
    key: "ترتیب کی کلید",
    value: "قدر",
    group: "گروپ",
    description: "تفصیل",
    updated: "آخری بار اپ ڈیٹ",
    noResults: "آپ کی تلاش سے کوئی نتیجہ نہیں ملا۔",
    retry: "دوبارہ کوشش کریں",
    accessDenied: "آپ کو ترتیبات دیکھنے کی اجازت نہیں ہے۔",
    loadError: "ترتیبات لوڈ نہیں ہو سکیں۔",
    currency: "کرنسی",
    database: "ڈیٹا بیس",
    apiStatus: "API کی حالت",
    readOnly: "صرف پڑھنے کے لیے",
    noDescription: "کوئی تفصیل نہیں",
    true: "ہاں",
    false: "نہیں",
  },
  ar: {
    title: "إعدادات النظام",
    subtitle: "إدارة ومراجعة إعدادات منصة Safarnama.",
    overview: "نظرة عامة على الإعدادات",
    all: "كل الإعدادات",
    search: "البحث في الإعدادات...",
    refresh: "تحديث",
    loading: "جارٍ تحميل الإعدادات...",
    loaded: "تم تحميل الإعدادات",
    emptyTitle: "لا توجد إعدادات مهيأة بعد",
    emptyDescription: "لم يُرجع الخادم أي سجلات إعدادات حتى الآن.",
    unavailable: "واجهة قراءة فقط",
    unavailableDescription: "واجهة الخادم الحالية لا تدعم إنشاء الإعدادات أو تعديلها.",
    records: "السجلات",
    public: "عام",
    private: "خاص",
    key: "مفتاح الإعداد",
    value: "القيمة",
    group: "المجموعة",
    description: "الوصف",
    updated: "آخر تحديث",
    noResults: "لا توجد إعدادات تطابق البحث.",
    retry: "إعادة المحاولة",
    accessDenied: "ليس لديك إذن لعرض إعدادات النظام.",
    loadError: "تعذر تحميل إعدادات النظام.",
    currency: "العملة",
    database: "قاعدة البيانات",
    apiStatus: "حالة API",
    readOnly: "للقراءة فقط",
    noDescription: "لا يوجد وصف",
    true: "نعم",
    false: "لا",
  },
};

function readPermissions(): string[] {
  const token = getAdminAccessToken();
  if (!token) return [];

  try {
    const payload = token.split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));
    const permissions = Array.isArray(parsed.permissions)
      ? parsed.permissions
      : [];

    return Array.isArray(parsed.roles) && parsed.roles.includes("Super Admin")
      ? [...new Set([...permissions, "*"])]
      : permissions;
  } catch {
    return [];
  }
}

function canAccess(permissions: string[], permission: string) {
  return (
    permissions.includes("*") ||
    permissions.includes(permission) ||
    permissions.includes(`${permission.split(".")[0]}.*`)
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return value ? "true" : "false";

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}

export default function SettingsPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);
  const [records, setRecords] = useState<SettingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState("all");

  const permissions = useMemo(() => readPermissions(), []);
  const canView = canAccess(permissions, "settings.view");
  const text = copy[locale];
  const rtl = locale !== "en";

  useEffect(() => {
    const syncLocale = () => {
      const lang = document.documentElement.lang.toLowerCase();
      setLocale(lang === "ur" || lang === "ar" ? lang : "en");
      setLocaleReady(true);
    };

    syncLocale();

    const observer = new MutationObserver(syncLocale);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang", "dir"],
    });

    return () => observer.disconnect();
  }, []);

  const loadSettings = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await adminApiRequest<SettingRecord[]>("/settings");
      setRecords(Array.isArray(result) ? result : []);
    } catch {
      setError(text.loadError);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [canView, text.loadError]);

  useEffect(() => {
    if (localeReady && canView) {
      void loadSettings();
    } else if (localeReady && !canView) {
      setLoading(false);
    }
  }, [localeReady, canView, loadSettings]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((record) => {
      const group = (record.group ?? "general").toLowerCase();
      const section = sections.find((item) =>
        item.keywords.some((keyword) => group.includes(keyword)),
      );

      const matchesSection =
        activeSection === "all" ||
        (activeSection === "general"
          ? !section
          : section?.id === activeSection);

      const searchable = [
        record.key,
        record.group ?? "",
        record.description ?? "",
        formatValue(record.value),
      ]
        .join(" ")
        .toLowerCase();

      return matchesSection && (!query || searchable.includes(query));
    });
  }, [records, search, activeSection]);

  const publicCount = records.filter((record) => record.isPublic).length;

  if (!localeReady) {
    return <div className="min-h-[50vh] animate-pulse rounded-2xl bg-white/[0.03]" />;
  }

  if (!canView) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-400/20 bg-red-400/[0.06] p-8 text-center">
        <LockKeyhole className="mx-auto mb-4 h-8 w-8 text-red-300" />
        <h1 className="text-xl font-semibold text-white">{text.title}</h1>
        <p className="mt-2 text-sm text-white/55">{text.accessDenied}</p>
      </div>
    );
  }

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-7 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
            <SlidersHorizontal className="h-4 w-4" />
            System control
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {text.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/50">
            {text.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSettings()}
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white transition hover:border-lime-300/30 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {text.refresh}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#111a18] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/50">{text.records}</span>
            <Database className="h-5 w-5 text-lime-300" />
          </div>
          <div className="mt-4 text-3xl font-semibold tabular-nums text-white">
            {records.length}
          </div>
          <p className="mt-1 text-xs text-white/35">{text.overview}</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111a18] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/50">{text.public}</span>
            <Globe className="h-5 w-5 text-sky-300" />
          </div>
          <div className="mt-4 text-3xl font-semibold tabular-nums text-white">
            {publicCount}
          </div>
          <p className="mt-1 text-xs text-white/35">{text.private}: {records.length - publicCount}</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111a18] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/50">{text.apiStatus}</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-300" />
          </div>
          <div className="mt-4 text-xl font-semibold text-white">
            {text.loaded}
          </div>
          <p className="mt-1 text-xs text-white/35">GET /settings</p>
        </div>

        <div className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/50">{text.unavailable}</span>
            <LockKeyhole className="h-5 w-5 text-amber-200" />
          </div>
          <div className="mt-4 text-xl font-semibold text-amber-100">
            {text.readOnly}
          </div>
          <p className="mt-1 text-xs text-white/35">Create / Update unavailable</p>
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4 sm:p-5">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
        <div>
          <h2 className="text-sm font-semibold text-amber-100">
            {text.unavailable}
          </h2>
          <p className="mt-1 text-sm leading-6 text-white/55">
            {text.unavailableDescription}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-white/[0.08] bg-[#111a18] p-3">
          <p className="px-3 pb-3 pt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">
            {text.overview}
          </p>

          <button
            type="button"
            onClick={() => setActiveSection("all")}
            className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start text-sm transition ${
              activeSection === "all"
                ? "bg-lime-300/10 text-lime-200"
                : "text-white/55 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="flex-1">{text.all}</span>
            <span className="text-xs tabular-nums">{records.length}</span>
          </button>

          {sections.map((section) => {
            const Icon = section.icon;
            const count = records.filter((record) => {
              const group = (record.group ?? "general").toLowerCase();
              const match = sections.find((item) =>
                item.keywords.some((keyword) => group.includes(keyword)),
              );
              return section.id === "general" ? !match : match?.id === section.id;
            }).length;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start text-sm transition ${
                  activeSection === section.id
                    ? "bg-lime-300/10 text-lime-200"
                    : "text-white/55 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{section.title}</span>
                <span className="text-xs tabular-nums">{count}</span>
              </button>
            );
          })}
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {activeSection === "all"
                  ? text.all
                  : sections.find((section) => section.id === activeSection)?.title}
              </h2>
              <p className="mt-1 text-xs text-white/40">
                {filteredRecords.length} {text.records.toLowerCase()}
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text.search}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-lime-300/40"
              />
            </div>
          </div>

          {error && (
            <div className="flex flex-col gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-red-200">{error}</p>
              <button
                type="button"
                onClick={() => void loadSettings()}
                className="text-sm font-semibold text-red-100 underline underline-offset-4"
              >
                {text.retry}
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#111a18] p-10 text-center">
              <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-lime-300" />
              <p className="text-sm text-white/50">{text.loading}</p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#111a18]/70 px-5 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                <Database className="h-6 w-6 text-white/35" />
              </div>
              <h3 className="text-base font-semibold text-white">
                {search || activeSection !== "all"
                  ? text.noResults
                  : text.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-white/45">
                {search || activeSection !== "all"
                  ? text.noResults
                  : text.emptyDescription}
              </p>
              {!search && activeSection === "all" && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/45">
                  <Coins className="h-3.5 w-3.5" />
                  {text.currency}
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111a18]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] bg-white/[0.025] text-xs uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-4 font-medium">{text.key}</th>
                      <th className="px-5 py-4 font-medium">{text.value}</th>
                      <th className="px-5 py-4 font-medium">{text.group}</th>
                      <th className="px-5 py-4 font-medium">{text.updated}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredRecords.map((record) => (
                      <tr key={record.id} className="align-top transition hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
                          <p className="font-medium text-white">{record.key}</p>
                          <p className="mt-1 text-xs text-white/35">
                            {record.description || text.noDescription}
                          </p>
                          <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${
                            record.isPublic
                              ? "bg-sky-300/10 text-sky-200"
                              : "bg-white/[0.06] text-white/45"
                          }`}>
                            {record.isPublic ? text.public : text.private}
                          </span>
                        </td>
                        <td className="max-w-sm px-5 py-4">
                          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-5 text-lime-100/80">
                            {formatValue(record.value)}
                          </pre>
                        </td>
                        <td className="px-5 py-4 text-white/55">
                          {record.group || "—"}
                        </td>
                        <td className="px-5 py-4 text-xs text-white/40">
                          {formatDate(record.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}