"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, CalendarDays, ChevronLeft, ChevronRight, Clock3,
  Download, Eye, FileSpreadsheet, FileText, Filter, RefreshCw,
  Search, ShieldCheck, UserRound, X
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";

type ActivityLog = {
  id: string;
  userId: string | null;
  action: string;
  module: string;
  entityType: string | null;
  entityId: string | null;
  description: string | null;
  metadata: unknown;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
  } | null;
};

type ActivityResponse = {
  items: ActivityLog[];
  meta: { page: number; limit: number; total: number; pages: number };
};

const labels: Record<Locale, Record<string, string>> = {
  en: {
    title: "Activity logs", subtitle: "A secure, chronological record of administrative activity.",
    total: "Total records", page: "Current page", modules: "Modules represented",
    search: "Search description, entity type or ID...", module: "All modules",
    action: "All actions", from: "From date", to: "To date", apply: "Apply filters",
    reset: "Reset", refresh: "Refresh", loading: "Loading activity logs...",
    empty: "No activity records found.", noPermission: "You do not have permission to view activity logs.",
    error: "Unable to load activity logs.", retry: "Try again", date: "Date & time",
    user: "User", actionLabel: "Action", moduleLabel: "Module", description: "Description",
    details: "Details", close: "Close details", previous: "Previous", next: "Next",
    showing: "Showing", of: "of", records: "records", exportCsv: "Export CSV",
    exportExcel: "Export Excel", exporting: "Preparing export...", ip: "IP address",
    entity: "Entity", userAgent: "User agent", metadata: "Metadata",
    anonymous: "System / unknown user", view: "View details",
    readOnly: "Read-only audit trail", readOnlyInfo: "Activity records cannot be edited or deleted from this screen.",
    exportError: "Unable to prepare the export.", noResults: "No matching records.",
    all: "All",
  },
  ur: {
    title: "سرگرمی لاگز", subtitle: "انتظامی سرگرمیوں کا محفوظ ریکارڈ",
    total: "کل ریکارڈ", page: "موجودہ صفحہ", modules: "ماڈیولز",
    search: "تفصیل یا شناخت تلاش کریں...", module: "تمام ماڈیولز",
    action: "تمام کارروائیاں", from: "شروع کی تاریخ", to: "آخری تاریخ",
    apply: "فلٹر لگائیں", reset: "ری سیٹ", refresh: "تازہ کریں",
    loading: "ریکارڈ لوڈ ہو رہے ہیں...", empty: "کوئی ریکارڈ نہیں ملا۔",
    noPermission: "آپ کو یہ ریکارڈ دیکھنے کی اجازت نہیں۔",
    error: "ریکارڈ لوڈ نہیں ہو سکے۔", retry: "دوبارہ کوشش کریں",
    date: "تاریخ اور وقت", user: "صارف", actionLabel: "کارروائی",
    moduleLabel: "ماڈیول", description: "تفصیل", details: "تفصیلات",
    close: "بند کریں", previous: "پچھلا", next: "اگلا",
    showing: "دکھا رہے ہیں", of: "میں سے", records: "ریکارڈ",
    exportCsv: "CSV برآمد", exportExcel: "Excel برآمد",
    exporting: "برآمد تیار ہو رہی ہے...", ip: "IP پتہ", entity: "آئٹم",
    userAgent: "User agent", metadata: "میٹا ڈیٹا",
    anonymous: "سسٹم / نامعلوم صارف", view: "تفصیلات دیکھیں",
    readOnly: "صرف پڑھنے کا ریکارڈ",
    readOnlyInfo: "یہاں سرگرمی کے ریکارڈ میں ترمیم یا حذف نہیں کیا جا سکتا۔",
    exportError: "برآمد تیار نہیں ہو سکی۔", noResults: "کوئی ریکارڈ نہیں ملا۔",
    all: "تمام",
  },
  ar: {
    title: "سجل النشاط", subtitle: "سجل آمن ومرتب زمنياً للأنشطة الإدارية.",
    total: "إجمالي السجلات", page: "الصفحة الحالية", modules: "الوحدات",
    search: "ابحث في الوصف أو نوع العنصر أو رقمه...",
    module: "كل الوحدات", action: "كل الإجراءات",
    from: "من تاريخ", to: "إلى تاريخ", apply: "تطبيق الفلاتر",
    reset: "إعادة ضبط", refresh: "تحديث", loading: "جارٍ تحميل السجلات...",
    empty: "لا توجد سجلات نشاط.", noPermission: "ليس لديك إذن لعرض سجل النشاط.",
    error: "تعذر تحميل سجل النشاط.", retry: "إعادة المحاولة",
    date: "التاريخ والوقت", user: "المستخدم", actionLabel: "الإجراء",
    moduleLabel: "الوحدة", description: "الوصف", details: "التفاصيل",
    close: "إغلاق التفاصيل", previous: "السابق", next: "التالي",
    showing: "عرض", of: "من", records: "سجلات",
    exportCsv: "تصدير CSV", exportExcel: "تصدير Excel",
    exporting: "جارٍ تجهيز التصدير...", ip: "عنوان IP", entity: "العنصر",
    userAgent: "User agent", metadata: "البيانات الوصفية",
    anonymous: "النظام / مستخدم غير معروف", view: "عرض التفاصيل",
    readOnly: "سجل للقراءة فقط",
    readOnlyInfo: "لا يمكن تعديل سجلات النشاط أو حذفها من هذه الشاشة.",
    exportError: "تعذر تجهيز التصدير.", noResults: "لا توجد سجلات مطابقة.",
    all: "الكل",
  },
};

function readPermissions(): string[] {
  const token = getAdminAccessToken();
  if (!token) return [];

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));
    const permissions = Array.isArray(parsed.permissions) ? parsed.permissions : [];
    return Array.isArray(parsed.roles) && parsed.roles.includes("Super Admin")
      ? [...new Set([...permissions, "*"])]
      : permissions;
  } catch {
    return [];
  }
}

function canAccess(permissions: string[], permission: string) {
  return permissions.includes("*") ||
    permissions.includes(permission) ||
    permissions.includes(`${permission.split(".")[0]}.*`);
}

function displayUser(log: ActivityLog, anonymous: string) {
  const name = [log.user?.firstName, log.user?.lastName].filter(Boolean).join(" ");
  return name || log.user?.email || anonymous;
}

function formatDate(value: string, locale: Locale) {
  const language = locale === "ur" ? "ur-PK" : locale === "ar" ? "ar" : "en-GB";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium", timeStyle: "short",
  }).format(date);
}

function csvCell(value: unknown) {
  const text = value == null ? "" :
    typeof value === "string" ? value : JSON.stringify(value);
  return `"${String(text).replace(/"/g, '""')}"`;
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function ActivityLogsPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);
  const [records, setRecords] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState<ActivityResponse["meta"]>({
    page: 1, limit: 25, total: 0, pages: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ActivityLog | null>(null);

  const permissions = useMemo(() => readPermissions(), []);
  const canView = canAccess(permissions, "activity_logs.view");
  const text = labels[locale];
  const rtl = locale !== "en";

  useEffect(() => {
    const sync = () => {
      const lang = document.documentElement.lang.toLowerCase();
      setLocale(lang === "ur" || lang === "ar" ? lang : "en");
      setLocaleReady(true);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang", "dir"],
    });
    return () => observer.disconnect();
  }, []);

  const queryString = useCallback((targetPage: number, targetLimit = 25) => {
    const params = new URLSearchParams({
      page: String(targetPage), limit: String(targetLimit),
    });
    if (search.trim()) params.set("search", search.trim());
    if (module) params.set("module", module);
    if (action) params.set("action", action);
    if (from) params.set("from", from);
    if (to) params.set("to", `${to}T23:59:59.999`);
    return params.toString();
  }, [search, module, action, from, to]);

  const loadLogs = useCallback(async () => {
    if (!canView) return;
    setLoading(true);
    setError("");
    try {
      const result = await adminApiRequest<ActivityResponse>(
        `/activity-logs?${queryString(page)}`
      );
      setRecords(Array.isArray(result?.items) ? result.items : []);
      setMeta(result?.meta ?? { page, limit: 25, total: 0, pages: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : text.error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [canView, page, queryString, text.error]);

  useEffect(() => {
    if (localeReady && canView) void loadLogs();
  }, [localeReady, canView, loadLogs]);

  const modules = useMemo(
    () => [...new Set(records.map((record) => record.module).filter(Boolean))].sort(),
    [records]
  );
  const actions = useMemo(
    () => [...new Set(records.map((record) => record.action).filter(Boolean))].sort(),
    [records]
  );

  const applyFilters = () => {
    setSearch(searchInput.trim());
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setModule("");
    setAction("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const exportRecords = async (format: "csv" | "excel") => {
    setExporting(format);
    setError("");
    try {
      const first = await adminApiRequest<ActivityResponse>(
        `/activity-logs?${queryString(1, 100)}`
      );
      const all = [...(first.items ?? [])];
      const pages = first.meta?.pages ?? 1;

      for (let current = 2; current <= pages; current++) {
        const result = await adminApiRequest<ActivityResponse>(
          `/activity-logs?${queryString(current, 100)}`
        );
        all.push(...(result.items ?? []));
      }

      const headers = [
        "Date", "User", "Email", "Action", "Module", "Description",
        "Entity Type", "Entity ID", "IP Address", "User Agent", "Metadata",
      ];
      const rows = all.map((log) => [
        log.createdAt, displayUser(log, "System / unknown user"),
        log.user?.email ?? "", log.action, log.module, log.description ?? "",
        log.entityType ?? "", log.entityId ?? "", log.ipAddress ?? "",
        log.userAgent ?? "", log.metadata ?? "",
      ]);

      if (format === "csv") {
        const content = "\uFEFF" + [headers, ...rows]
          .map((row) => row.map(csvCell).join(",")).join("\r\n");
        downloadFile(content, `safarnama-activity-logs-${Date.now()}.csv`, "text/csv;charset=utf-8");
      } else {
        const table = [headers, ...rows].map((row) =>
          `<tr>${row.map((cell) => `<td>${String(cell ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")}</td>`).join("")}</tr>`
        ).join("");
        const content = `<html><head><meta charset="utf-8"></head><body><table>${table}</table></body></html>`;
        downloadFile("\uFEFF" + content, `safarnama-activity-logs-${Date.now()}.xls`, "application/vnd.ms-excel;charset=utf-8");
      }
    } catch {
      setError(text.exportError);
    } finally {
      setExporting("");
    }
  };

  if (!canView) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#101813] p-10 text-center text-slate-300">
        <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-lime-300" />
        <h1 className="text-xl font-semibold">{text.noPermission}</h1>
      </div>
    );
  }

  return (
    <main dir={rtl ? "rtl" : "ltr"} className="space-y-6 text-slate-100">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">
            <Activity size={15} /> Safarnama / System
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{text.title}</h1>
          <p className="mt-2 text-sm text-slate-400">{text.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => void loadLogs()} disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm hover:bg-white/[0.08] disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> {text.refresh}
          </button>
          <button onClick={() => void exportRecords("csv")} disabled={!!exporting || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm hover:bg-white/[0.08] disabled:opacity-50">
            <FileText size={16} /> {exporting === "csv" ? text.exporting : text.exportCsv}
          </button>
          <button onClick={() => void exportRecords("excel")} disabled={!!exporting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-semibold text-[#101710] hover:bg-lime-200 disabled:opacity-50">
            <FileSpreadsheet size={16} /> {exporting === "excel" ? text.exporting : text.exportExcel}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: text.total, value: meta.total.toLocaleString(), icon: Activity },
          { label: text.page, value: `${meta.page} / ${Math.max(meta.pages, 1)}`, icon: CalendarDays },
          { label: text.modules, value: modules.length.toString(), icon: ShieldCheck },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-white/[0.08] bg-[#111a15] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{item.label}</span>
              <item.icon size={18} className="text-lime-300" />
            </div>
            <div className="mt-3 text-2xl font-semibold tabular-nums">{item.value}</div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-[#111a15] p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <Filter size={17} className="text-lime-300" /> {text.apply}
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500 rtl:left-auto rtl:right-3" />
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") applyFilters(); }}
              placeholder={text.search}
              className="w-full rounded-xl border border-white/10 bg-[#0b120e] py-2.5 pl-10 pr-3 text-sm outline-none placeholder:text-slate-500 focus:border-lime-300/50 rtl:pl-3 rtl:pr-10" />
          </div>
          <select value={module} onChange={(event) => { setModule(event.target.value); setPage(1); }}
            className="rounded-xl border border-white/10 bg-[#0b120e] px-3 py-2.5 text-sm outline-none">
            <option value="">{text.module}</option>
            {modules.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={action} onChange={(event) => { setAction(event.target.value); setPage(1); }}
            className="rounded-xl border border-white/10 bg-[#0b120e] px-3 py-2.5 text-sm outline-none">
            <option value="">{text.action}</option>
            {actions.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <input aria-label={text.from} type="date" value={from}
            onChange={(event) => { setFrom(event.target.value); setPage(1); }}
            className="min-w-0 rounded-xl border border-white/10 bg-[#0b120e] px-3 py-2.5 text-sm [color-scheme:dark]" />
          <input aria-label={text.to} type="date" value={to}
            onChange={(event) => { setTo(event.target.value); setPage(1); }}
            className="min-w-0 rounded-xl border border-white/10 bg-[#0b120e] px-3 py-2.5 text-sm [color-scheme:dark]" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={applyFilters}
            className="rounded-xl bg-lime-300 px-4 py-2 text-sm font-semibold text-[#101710] hover:bg-lime-200">
            {text.apply}
          </button>
          <button onClick={resetFilters}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/[0.06]">
            {text.reset}
          </button>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-lime-300/15 bg-lime-300/[0.05] p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-lime-300" size={18} />
        <div>
          <p className="text-sm font-semibold text-lime-200">{text.readOnly}</p>
          <p className="mt-1 text-xs text-slate-400">{text.readOnlyInfo}</p>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-200">
          <span>{error}</span>
          <button onClick={() => void loadLogs()} className="font-semibold underline">{text.retry}</button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111a15]">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Clock3 size={17} className="text-lime-300" /> {text.title}
          </div>
          <span className="text-xs text-slate-500">{meta.total.toLocaleString()} {text.records}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm rtl:text-right">
            <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">{text.date}</th>
                <th className="px-5 py-4">{text.user}</th>
                <th className="px-5 py-4">{text.actionLabel}</th>
                <th className="px-5 py-4">{text.moduleLabel}</th>
                <th className="px-5 py-4">{text.description}</th>
                <th className="px-5 py-4 text-right rtl:text-left">{text.details}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-14 text-center text-slate-400">
                  <RefreshCw className="mx-auto mb-3 animate-spin text-lime-300" size={22} /> {text.loading}
                </td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-14 text-center text-slate-400">
                  <Activity className="mx-auto mb-3 opacity-40" size={28} />
                  {error ? text.error : text.empty}
                </td></tr>
              ) : records.map((log) => (
                <tr key={log.id} className="transition hover:bg-white/[0.025]">
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">{formatDate(log.createdAt, locale)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-slate-400">
                        <UserRound size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-[180px] truncate font-medium text-slate-200">{displayUser(log, text.anonymous)}</p>
                        <p className="max-w-[180px] truncate text-xs text-slate-500">{log.user?.email ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-lg border border-lime-300/15 bg-lime-300/[0.06] px-2.5 py-1 text-xs font-medium text-lime-200">{log.action}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{log.module}</td>
                  <td className="max-w-[260px] truncate px-5 py-4 text-slate-400">{log.description || "—"}</td>
                  <td className="px-5 py-4 text-right rtl:text-left">
                    <button onClick={() => setSelected(log)} aria-label={text.view}
                      className="rounded-lg border border-white/10 p-2 text-slate-300 hover:border-lime-300/30 hover:text-lime-200">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4">
          <p className="text-xs text-slate-500">
            {text.showing} {records.length ? (meta.page - 1) * meta.limit + 1 : 0}
            {"–"}{(meta.page - 1) * meta.limit + records.length} {text.of} {meta.total} {text.records}
          </p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-30">
              <ChevronLeft size={15} /> {text.previous}
            </button>
            <span className="min-w-16 text-center text-xs tabular-nums text-slate-400">{meta.page} / {Math.max(meta.pages, 1)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage((value) => value + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-30">
              {text.next} <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <div role="dialog" aria-modal="true" aria-label={text.details}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111a15] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-lime-300">{text.details}</p>
                <h2 className="mt-1 text-lg font-semibold">{selected.action} · {selected.module}</h2>
              </div>
              <button onClick={() => setSelected(null)} aria-label={text.close}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              {[
                [text.date, formatDate(selected.createdAt, locale)],
                [text.user, displayUser(selected, text.anonymous)],
                [text.actionLabel, selected.action],
                [text.moduleLabel, selected.module],
                [text.entity, [selected.entityType, selected.entityId].filter(Boolean).join(" · ") || "—"],
                [text.ip, selected.ipAddress || "—"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 break-words text-sm text-slate-200">{value}</p>
                </div>
              ))}
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs text-slate-500">{text.description}</p>
                <p className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-sm text-slate-200">
                  {selected.description || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs text-slate-500">{text.userAgent}</p>
                <p className="break-all rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-xs text-slate-400">
                  {selected.userAgent || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs text-slate-500">{text.metadata}</p>
                <pre className="max-h-52 overflow-auto rounded-xl border border-white/[0.07] bg-[#090f0b] p-3 text-xs text-slate-300">
                  {selected.metadata == null ? "—" : JSON.stringify(selected.metadata, null, 2)}
                </pre>
              </div>
            </div>
            <div className="flex justify-end border-t border-white/10 p-4">
              <button onClick={() => setSelected(null)}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/[0.06]">{text.close}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}