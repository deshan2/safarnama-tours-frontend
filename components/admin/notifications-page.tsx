"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell, Search, Plus, Pencil, Trash2, Download, X, RefreshCw,
  Mail, MessageSquare, Smartphone, CheckCircle2, AlertCircle,
  FileText, Power, ChevronLeft, ChevronRight,
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";
type Channel = "EMAIL" | "SMS" | "WHATSAPP";
type Tab = "templates" | "logs";

type NotificationTemplate = {
  id: string;
  key: string;
  channel: Channel;
  locale: string;
  subject: string | null;
  body: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type EmailLog = {
  id: string;
  recipient?: string;
  subject?: string;
  status?: string;
  template?: string;
  createdAt?: string;
};

type ResourceResponse<T> = {
  items?: T[];
  meta?: { page: number; limit: number; total: number; pages: number };
};

const PAGE_SIZE = 100;

const emptyForm = {
  key: "",
  channel: "EMAIL" as Channel,
  locale: "en",
  subject: "",
  body: "",
  isActive: true,
};

const copy = {
  en: {
    title: "Notifications & templates",
    subtitle: "Manage multilingual email, SMS and WhatsApp notification templates.",
    templates: "Templates",
    logs: "Email delivery logs",
    newTemplate: "New template",
    search: "Search templates...",
    channel: "Channel",
    language: "Language",
    all: "All",
    email: "Email",
    sms: "SMS",
    whatsapp: "WhatsApp",
    key: "Template key",
    subject: "Subject",
    body: "Message body",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    actions: "Actions",
    edit: "Edit",
    delete: "Delete",
    activate: "Activate",
    deactivate: "Deactivate",
    save: "Save template",
    update: "Update template",
    cancel: "Cancel",
    createTitle: "Create notification template",
    editTitle: "Edit notification template",
    noTemplates: "No notification templates found.",
    noLogs: "No email delivery logs found.",
    recipient: "Recipient",
    template: "Template",
    date: "Date",
    refresh: "Refresh",
    exportCsv: "CSV",
    exportExcel: "Excel",
    loading: "Loading records...",
    saving: "Saving...",
    required: "Please complete the required fields.",
    saved: "Template saved successfully.",
    removed: "Template deleted successfully.",
    updated: "Template status updated.",
    confirmDelete: "Delete this template? This will soft-delete the record.",
    accessDenied: "You do not have permission to view notification templates.",
    error: "Something went wrong.",
    page: "Page",
    of: "of",
    total: "records",
    noSubject: "No subject",
    noRecipient: "—",
    placeholders: "Placeholders such as {{firstName}} can be used in the message.",
    activeHint: "Only active templates are selected by the notification dispatcher.",
    channelHint: "Choose the delivery channel for this template.",
    logsHint: "Email delivery history from the configured email integration.",
    failed: "Failed",
    sent: "Sent",
    pending: "Pending",
  },
  ur: {
    title: "اطلاعات اور ٹیمپلیٹس",
    subtitle: "ای میل، ایس ایم ایس اور واٹس ایپ کے کثیر لسانی ٹیمپلیٹس کا انتظام کریں۔",
    templates: "ٹیمپلیٹس",
    logs: "ای میل لاگز",
    newTemplate: "نیا ٹیمپلیٹ",
    search: "ٹیمپلیٹس تلاش کریں...",
    channel: "چینل",
    language: "زبان",
    all: "تمام",
    email: "ای میل",
    sms: "ایس ایم ایس",
    whatsapp: "واٹس ایپ",
    key: "ٹیمپلیٹ کی",
    subject: "موضوع",
    body: "پیغام",
    status: "حالت",
    active: "فعال",
    inactive: "غیر فعال",
    actions: "اعمال",
    edit: "ترمیم",
    delete: "حذف",
    activate: "فعال کریں",
    deactivate: "غیر فعال کریں",
    save: "محفوظ کریں",
    update: "اپ ڈیٹ کریں",
    cancel: "منسوخ",
    createTitle: "نیا نوٹیفکیشن ٹیمپلیٹ",
    editTitle: "ٹیمپلیٹ میں ترمیم",
    noTemplates: "کوئی ٹیمپلیٹ نہیں ملا۔",
    noLogs: "کوئی ای میل لاگ نہیں ملا۔",
    recipient: "وصول کنندہ",
    template: "ٹیمپلیٹ",
    date: "تاریخ",
    refresh: "تازہ کریں",
    exportCsv: "CSV",
    exportExcel: "Excel",
    loading: "ریکارڈ لوڈ ہو رہے ہیں...",
    saving: "محفوظ ہو رہا ہے...",
    required: "ضروری خانے مکمل کریں۔",
    saved: "ٹیمپلیٹ کامیابی سے محفوظ ہو گیا۔",
    removed: "ٹیمپلیٹ حذف ہو گیا۔",
    updated: "ٹیمپلیٹ کی حالت اپ ڈیٹ ہو گئی۔",
    confirmDelete: "کیا آپ یہ ٹیمپلیٹ حذف کرنا چاہتے ہیں؟",
    accessDenied: "آپ کو یہ صفحہ دیکھنے کی اجازت نہیں ہے۔",
    error: "ایک مسئلہ پیش آیا۔",
    page: "صفحہ",
    of: "از",
    total: "ریکارڈ",
    noSubject: "کوئی موضوع نہیں",
    noRecipient: "—",
    placeholders: "پیغام میں {{firstName}} جیسے پلیس ہولڈرز استعمال کیے جا سکتے ہیں۔",
    activeHint: "صرف فعال ٹیمپلیٹس نوٹیفکیشن سروس استعمال کرتی ہے۔",
    channelHint: "اس ٹیمپلیٹ کے لیے چینل منتخب کریں۔",
    logsHint: "ای میل انٹیگریشن سے ڈیلیوری کی تاریخ۔",
    failed: "ناکام",
    sent: "بھیج دیا گیا",
    pending: "زیر التوا",
  },
  ar: {
    title: "الإشعارات والقوالب",
    subtitle: "إدارة قوالب البريد الإلكتروني والرسائل القصيرة وواتساب متعددة اللغات.",
    templates: "القوالب",
    logs: "سجلات البريد الإلكتروني",
    newTemplate: "قالب جديد",
    search: "البحث في القوالب...",
    channel: "القناة",
    language: "اللغة",
    all: "الكل",
    email: "البريد الإلكتروني",
    sms: "رسائل SMS",
    whatsapp: "واتساب",
    key: "مفتاح القالب",
    subject: "الموضوع",
    body: "نص الرسالة",
    status: "الحالة",
    active: "نشط",
    inactive: "غير نشط",
    actions: "الإجراءات",
    edit: "تعديل",
    delete: "حذف",
    activate: "تفعيل",
    deactivate: "تعطيل",
    save: "حفظ القالب",
    update: "تحديث القالب",
    cancel: "إلغاء",
    createTitle: "إنشاء قالب إشعار",
    editTitle: "تعديل قالب الإشعار",
    noTemplates: "لم يتم العثور على قوالب.",
    noLogs: "لم يتم العثور على سجلات بريد إلكتروني.",
    recipient: "المستلم",
    template: "القالب",
    date: "التاريخ",
    refresh: "تحديث",
    exportCsv: "CSV",
    exportExcel: "Excel",
    loading: "جارٍ تحميل السجلات...",
    saving: "جارٍ الحفظ...",
    required: "يرجى إكمال الحقول المطلوبة.",
    saved: "تم حفظ القالب بنجاح.",
    removed: "تم حذف القالب بنجاح.",
    updated: "تم تحديث حالة القالب.",
    confirmDelete: "هل تريد حذف هذا القالب؟",
    accessDenied: "ليس لديك إذن لعرض قوالب الإشعارات.",
    error: "حدث خطأ ما.",
    page: "صفحة",
    of: "من",
    total: "سجل",
    noSubject: "بدون موضوع",
    noRecipient: "—",
    placeholders: "يمكن استخدام متغيرات مثل {{firstName}} داخل الرسالة.",
    activeHint: "تستخدم خدمة الإشعارات القوالب النشطة فقط.",
    channelHint: "اختر قناة إرسال هذا القالب.",
    logsHint: "سجل تسليم البريد الإلكتروني من خدمة البريد المهيأة.",
    failed: "فشل",
    sent: "تم الإرسال",
    pending: "قيد الانتظار",
  },
};

function readPermissions(): string[] {
  const token = getAdminAccessToken();
  if (!token) return [];

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));
    const permissions = Array.isArray(parsed.permissions) ? parsed.permissions : [];

    if (Array.isArray(parsed.roles) && parsed.roles.includes("Super Admin")) {
      return [...new Set([...permissions, "*"])];
    }

    return permissions;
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

const panelClass = "rounded-2xl border border-white/[0.07] bg-[#101a2b]";
const inputClass = "w-full rounded-xl border border-slate-700 bg-[#0a1423] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50";

export default function NotificationsPage() {
  const [tab, setTab] = useState<Tab>("templates");
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [localeFilter, setLocaleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);

  const permissions = useMemo(() => readPermissions(), []);
  const canView = canAccess(permissions, "notifications_templates.view");
  const canCreate = canAccess(permissions, "notifications_templates.create");
  const canUpdate = canAccess(permissions, "notifications_templates.update");
  const canDelete = canAccess(permissions, "notifications_templates.delete");
  const canExport = canAccess(permissions, "notifications_templates.export");
  const t = copy[locale];
  const rtl = locale !== "en";

  useEffect(() => {
    const syncLocale = () => {
      const current = document.documentElement.lang.toLowerCase();
      setLocale(current === "ur" || current === "ar" ? current : "en");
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

  const loadData = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (search.trim()) params.set("search", search.trim());

      if (tab === "templates") {
        const response = await adminApiRequest<ResourceResponse<NotificationTemplate>>(
          `/admin/resources/notifications?${params.toString()}`
        );
        setTemplates(Array.isArray(response?.items) ? response.items : []);
        setTotalPages(response?.meta?.pages ?? 1);
        setTotalRecords(response?.meta?.total ?? response?.items?.length ?? 0);
      } else {
        const response = await adminApiRequest<ResourceResponse<EmailLog>>(
          `/admin/resources/emailLogs?${params.toString()}`
        );
        setLogs(Array.isArray(response?.items) ? response.items : []);
        setTotalPages(response?.meta?.pages ?? 1);
        setTotalRecords(response?.meta?.total ?? response?.items?.length ?? 0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setLoading(false);
    }
  }, [canView, page, search, tab, t.error]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((item) =>
      (channelFilter === "all" || item.channel === channelFilter) &&
      (localeFilter === "all" || item.locale === localeFilter)
    );
  }, [templates, channelFilter, localeFilter]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEdit(item: NotificationTemplate) {
    setEditing(item);
    setForm({
      key: item.key,
      channel: item.channel,
      locale: item.locale,
      subject: item.subject ?? "",
      body: item.body,
      isActive: item.isActive,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.key.trim() || !form.locale.trim() || !form.body.trim()) {
      setError(t.required);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        key: form.key.trim(),
        channel: form.channel,
        locale: form.locale.trim().toLowerCase(),
        subject: form.subject.trim() || null,
        body: form.body.trim(),
        isActive: form.isActive,
      };

      if (editing) {
        await adminApiRequest(`/admin/resources/notifications/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/notifications", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      setSuccess(t.saved);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTemplate(item: NotificationTemplate) {
    setError("");
    setSuccess("");

    try {
      await adminApiRequest(`/admin/resources/notifications/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      setSuccess(t.updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    }
  }

  async function deleteTemplate(item: NotificationTemplate) {
    if (!window.confirm(t.confirmDelete)) return;

    setError("");
    setSuccess("");

    try {
      await adminApiRequest(`/admin/resources/notifications/${item.id}`, {
        method: "DELETE",
      });
      setSuccess(t.removed);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    }
  }

  async function exportResource(format: "csv" | "xlsx") {
    setExporting(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const resource = tab === "templates" ? "notifications" : "emailLogs";
      const response = await fetch(`${baseUrl}/admin/resources/${resource}/export.${format}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `safarnama-${resource}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setExporting(false);
    }
  }

  function changeTab(next: Tab) {
    setTab(next);
    setPage(1);
    setSearch("");
    setError("");
    setSuccess("");
  }

  if (!localeReady) return null;

  if (!canView) {
    return (
      <main className="min-h-screen bg-[#080f1d] p-6 text-slate-100" dir={rtl ? "rtl" : "ltr"}>
        <div className={`${panelClass} mx-auto max-w-2xl p-8 text-center`}>
          <AlertCircle className="mx-auto mb-3 h-9 w-9 text-amber-400" />
          <h1 className="text-xl font-semibold">{t.accessDenied}</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen space-y-6 bg-[#080f1d] p-4 text-slate-100 md:p-7" dir={rtl ? "rtl" : "ltr"}>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-blue-400">
            <Bell className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Communication center</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canExport && (
            <>
              <button type="button" onClick={() => void exportResource("csv")} disabled={exporting} className={buttonClass}>
                <Download className="h-4 w-4" /> {t.exportCsv}
              </button>
              <button type="button" onClick={() => void exportResource("xlsx")} disabled={exporting} className={buttonClass}>
                <Download className="h-4 w-4" /> {t.exportExcel}
              </button>
            </>
          )}
          <button type="button" onClick={() => void loadData()} disabled={loading} className={buttonClass}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> {t.refresh}
          </button>
          {tab === "templates" && canCreate && (
            <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500">
              <Plus className="h-4 w-4" /> {t.newTemplate}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/[0.07]">
        <button type="button" onClick={() => changeTab("templates")} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${tab === "templates" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-400 hover:text-white"}`}>
          <FileText className="h-4 w-4" /> {t.templates}
        </button>
        <button type="button" onClick={() => changeTab("logs")} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${tab === "logs" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-400 hover:text-white"}`}>
          <Mail className="h-4 w-4" /> {t.logs}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {success}
        </div>
      )}

      <section className={`${panelClass} p-4 md:p-5`}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative min-w-0 flex-1 xl:max-w-md">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder={tab === "templates" ? t.search : "Search email logs..."}
              className={`${inputClass} ps-10`}
            />
          </div>

          {tab === "templates" && (
            <div className="flex flex-wrap gap-2">
              <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value)} className={`${inputClass} min-w-36`}>
                <option value="all">{t.channel}: {t.all}</option>
                <option value="EMAIL">{t.email}</option>
                <option value="SMS">{t.sms}</option>
                <option value="WHATSAPP">{t.whatsapp}</option>
              </select>
              <select value={localeFilter} onChange={(event) => setLocaleFilter(event.target.value)} className={`${inputClass} min-w-36`}>
                <option value="all">{t.language}: {t.all}</option>
                <option value="en">English (EN)</option>
                <option value="ur">اردو (UR)</option>
                <option value="ar">العربية (AR)</option>
              </select>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{totalRecords} {t.total}</span>
          {tab === "logs" && <span>{t.logsHint}</span>}
        </div>
      </section>

      {tab === "templates" && (
        <section className={`${panelClass} overflow-hidden`}>
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-semibold">{t.templates}</h2>
            <p className="mt-1 text-xs text-slate-500">{t.activeHint}</p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">{t.loading}</div>
          ) : filteredTemplates.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="mx-auto mb-3 h-8 w-8 text-slate-600" />
              <p className="text-sm text-slate-400">{t.noTemplates}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-start text-sm">
                <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 text-start">{t.key}</th>
                    <th className="px-5 py-4 text-start">{t.channel}</th>
                    <th className="px-5 py-4 text-start">{t.language}</th>
                    <th className="px-5 py-4 text-start">{t.subject}</th>
                    <th className="px-5 py-4 text-start">{t.status}</th>
                    <th className="px-5 py-4 text-end">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredTemplates.map((item) => (
                    <tr key={item.id} className="transition hover:bg-white/[0.02]">
                      <td className="max-w-[230px] px-5 py-4">
                        <p className="truncate font-medium text-slate-200">{item.key}</p>
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">{item.body}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs">
                          {item.channel === "EMAIL" ? <Mail className="h-3.5 w-3.5" /> : item.channel === "SMS" ? <Smartphone className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
                          {item.channel}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs uppercase text-slate-300">{item.locale}</td>
                      <td className="max-w-[180px] truncate px-5 py-4 text-slate-400">{item.subject || t.noSubject}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-700/50 text-slate-400"}`}>
                          {item.isActive ? t.active : t.inactive}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1.5">
                          {canUpdate && (
                            <>
                              <button type="button" title={t.edit} onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-400">
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button type="button" title={item.isActive ? t.deactivate : t.activate} onClick={() => void toggleTemplate(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-500/10 hover:text-amber-400">
                                <Power className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {canDelete && (
                            <button type="button" title={t.delete} onClick={() => void deleteTemplate(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "logs" && (
        <section className={`${panelClass} overflow-hidden`}>
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-semibold">{t.logs}</h2>
            <p className="mt-1 text-xs text-slate-500">{t.logsHint}</p>
          </div>
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">{t.loading}</div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="mx-auto mb-3 h-8 w-8 text-slate-600" />
              <p className="text-sm text-slate-400">{t.noLogs}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-start text-sm">
                <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 text-start">{t.recipient}</th>
                    <th className="px-5 py-4 text-start">{t.subject}</th>
                    <th className="px-5 py-4 text-start">{t.template}</th>
                    <th className="px-5 py-4 text-start">{t.status}</th>
                    <th className="px-5 py-4 text-start">{t.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {logs.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4 text-slate-300">{item.recipient || t.noRecipient}</td>
                      <td className="max-w-[220px] truncate px-5 py-4 text-slate-400">{item.subject || t.noSubject}</td>
                      <td className="px-5 py-4 text-slate-400">{item.template || "—"}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${item.status?.toUpperCase() === "SENT" ? "bg-emerald-500/10 text-emerald-400" : item.status?.toUpperCase() === "FAILED" ? "bg-rose-500/10 text-rose-400" : "bg-slate-700/50 text-slate-400"}`}>
                          {item.status || "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {item.createdAt ? new Date(item.createdAt).toLocaleString(locale) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">{t.page} {page} {t.of} {totalPages}</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className={buttonClass}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((value) => value + 1)} className={buttonClass}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#101a2b] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 md:px-6">
              <div>
                <h2 className="text-lg font-semibold">{editing ? t.editTitle : t.createTitle}</h2>
                <p className="mt-1 text-xs text-slate-500">{t.channelHint}</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(event) => void saveTemplate(event)} className="space-y-4 p-5 md:p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-300">{t.key} *</span>
                  <input required value={form.key} onChange={(event) => setForm((current) => ({ ...current, key: event.target.value }))} className={inputClass} placeholder="booking_confirmation" />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-300">{t.channel} *</span>
                  <select value={form.channel} onChange={(event) => setForm((current) => ({ ...current, channel: event.target.value as Channel }))} className={inputClass}>
                    <option value="EMAIL">Email</option>
                    <option value="SMS">SMS</option>
                    <option value="WHATSAPP">WhatsApp</option>
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-300">{t.language} *</span>
                  <select value={form.locale} onChange={(event) => setForm((current) => ({ ...current, locale: event.target.value }))} className={inputClass}>
                    <option value="en">English (EN)</option>
                    <option value="ur">اردو (UR)</option>
                    <option value="ar">العربية (AR)</option>
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-300">{t.subject}</span>
                  <input value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))} className={inputClass} placeholder="Booking confirmation" />
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-300">{t.body} *</span>
                <textarea required rows={7} value={form.body} onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))} className={`${inputClass} resize-y`} placeholder="Dear {{firstName}}, your booking {{bookingReference}} has been confirmed." />
                <span className="text-xs text-slate-500">{t.placeholders}</span>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <input type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} className="mt-0.5 h-4 w-4 accent-blue-500" />
                <span>
                  <span className="block text-sm font-medium text-slate-200">{t.active}</span>
                  <span className="mt-1 block text-xs text-slate-500">{t.activeHint}</span>
                </span>
              </label>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.06] pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className={buttonClass}>{t.cancel}</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50">
                  {saving && <RefreshCw className="h-4 w-4 animate-spin" />}
                  {saving ? t.saving : editing ? t.update : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}