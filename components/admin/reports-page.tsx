"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3, CalendarDays, Download, FileSpreadsheet, FileText,
  Filter, RefreshCw, ShieldCheck, TrendingUp
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";
type Breakdown = { label: string; amount: number };
type Report = {
  range: { from: string; to: string };
  totalsByCurrency: { currency: string; amount: number }[];
  byMonth: Breakdown[];
  byPackage: Breakdown[];
  byDestination: Breakdown[];
  byStaff: Breakdown[];
  payments: unknown[];
};
type Option = { id: string; label: string };

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

const labels: Record<Locale, Record<string, string>> = {
  en: {
    title: "Reports & Analytics", subtitle: "Completed sales performance and revenue insights.",
    from: "From date", to: "To date", package: "All packages",
    destination: "All destinations", staff: "All staff", apply: "Apply filters",
    reset: "Reset", refresh: "Refresh", revenue: "Completed sales",
    transactions: "Completed payments", month: "Sales by month",
    packages: "Sales by package", destinations: "Sales by destination",
    staffSales: "Sales by staff", excel: "Export Excel", csv: "Export CSV",
    loading: "Loading report data...", empty: "No data available for this period.",
    noPermission: "You do not have permission to view reports.",
    exportDenied: "You do not have permission to export reports.",
    error: "Unable to load report data.", retry: "Try again",
    currency: "Currency", amount: "Amount", results: "results",
    filters: "Report filters", total: "Total",
  },
  ur: {
    title: "رپورٹس اور تجزیات", subtitle: "مکمل شدہ فروخت اور آمدنی کی تفصیلات",
    from: "شروع کی تاریخ", to: "اختتامی تاریخ", package: "تمام پیکجز",
    destination: "تمام مقامات", staff: "تمام عملہ", apply: "فلٹر لاگو کریں",
    reset: "ری سیٹ", refresh: "تازہ کریں", revenue: "مکمل فروخت",
    transactions: "مکمل ادائیگیاں", month: "ماہانہ فروخت",
    packages: "پیکج کے لحاظ سے فروخت", destinations: "مقام کے لحاظ سے فروخت",
    staffSales: "عملے کے لحاظ سے فروخت", excel: "Excel ڈاؤن لوڈ",
    csv: "CSV ڈاؤن لوڈ", loading: "رپورٹ لوڈ ہو رہی ہے...",
    empty: "اس مدت کے لیے کوئی ڈیٹا نہیں۔", noPermission: "آپ کو رپورٹس دیکھنے کی اجازت نہیں۔",
    exportDenied: "آپ کو رپورٹس ایکسپورٹ کرنے کی اجازت نہیں۔",
    error: "رپورٹ لوڈ نہیں ہو سکی۔", retry: "دوبارہ کوشش کریں",
    currency: "کرنسی", amount: "رقم", results: "نتائج",
    filters: "رپورٹ فلٹرز", total: "کل",
  },
  ar: {
    title: "التقارير والتحليلات", subtitle: "أداء المبيعات المكتملة وإحصاءات الإيرادات",
    from: "من تاريخ", to: "إلى تاريخ", package: "كل الباقات",
    destination: "كل الوجهات", staff: "كل الموظفين", apply: "تطبيق الفلاتر",
    reset: "إعادة ضبط", refresh: "تحديث", revenue: "إجمالي المبيعات",
    transactions: "المدفوعات المكتملة", month: "المبيعات حسب الشهر",
    packages: "المبيعات حسب الباقة", destinations: "المبيعات حسب الوجهة",
    staffSales: "المبيعات حسب الموظف", excel: "تصدير Excel",
    csv: "تصدير CSV", loading: "جارٍ تحميل التقرير...",
    empty: "لا توجد بيانات لهذه الفترة.", noPermission: "ليس لديك إذن لعرض التقارير.",
    exportDenied: "ليس لديك إذن لتصدير التقارير.",
    error: "تعذر تحميل التقرير.", retry: "إعادة المحاولة",
    currency: "العملة", amount: "المبلغ", results: "نتائج",
    filters: "فلاتر التقرير", total: "الإجمالي",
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

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function yearStart() {
  return `${new Date().getFullYear()}-01-01`;
}

function formatMoney(amount: number, currency: string) {
  return `${currency} ${Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  })}`;
}

export default function ReportsPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);
  const [from, setFrom] = useState(yearStart());
  const [to, setTo] = useState(today());
  const [packageId, setPackageId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [packages, setPackages] = useState<Option[]>([]);
  const [destinations, setDestinations] = useState<Option[]>([]);
  const [staff, setStaff] = useState<Option[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const permissions = useMemo(() => readPermissions(), []);
  const canView = canAccess(permissions, "reports.view");
  const canExport = canAccess(permissions, "reports.export");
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

  useEffect(() => {
    if (!localeReady || !canView) return;

    const loadOptions = async () => {
      const tasks: Promise<void>[] = [];

      if (canAccess(permissions, "tour_packages.view")) {
        tasks.push(adminApiRequest<any>("/admin/resources/packages?page=1&limit=200")
          .then(result => setPackages((result?.items ?? []).map((item: any) => ({
            id: item.id,
            label: item.translations?.[0]?.title ?? item.slug ?? item.id,
          }))))
          .catch(() => setPackages([])));
      }

      if (canAccess(permissions, "destinations.view")) {
        tasks.push(adminApiRequest<any>("/admin/resources/destinations?page=1&limit=200")
          .then(result => setDestinations((result?.items ?? []).map((item: any) => ({
            id: item.id,
            label: item.translations?.[0]?.name ?? item.country ?? item.slug ?? item.id,
          }))))
          .catch(() => setDestinations([])));
      }

      if (canAccess(permissions, "staff_roles.view")) {
        tasks.push(adminApiRequest<any>("/admin/resources/staff?page=1&limit=200")
          .then(result => setStaff((result?.items ?? []).map((item: any) => ({
            id: item.id,
            label: `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim() || item.email,
          }))))
          .catch(() => setStaff([])));
      }

      await Promise.all(tasks);
    };

    void loadOptions();
  }, [localeReady, canView, permissions]);

  const loadReport = useCallback(async () => {
    if (!from || !to || from > to) {
      setError("Please select a valid date range.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const query = new URLSearchParams({ from, to });
      if (packageId) query.set("packageId", packageId);
      if (destinationId) query.set("destinationId", destinationId);
      if (staffId) query.set("staffId", staffId);

      const result = await adminApiRequest<Report>(
        `/admin/reports/sales?${query.toString()}`
      );
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : text.error);
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [from, to, packageId, destinationId, staffId, text.error]);

  useEffect(() => {
    if (localeReady && canView) void loadReport();
  }, [localeReady, canView, loadReport]);

  async function exportReport(format: "xlsx" | "csv") {
    if (!canExport) {
      setNotice(text.exportDenied);
      return;
    }

    setExporting(format);
    setNotice("");
    try {
      const query = new URLSearchParams({ from, to });
      if (packageId) query.set("packageId", packageId);
      if (destinationId) query.set("destinationId", destinationId);
      if (staffId) query.set("staffId", staffId);

      const token = getAdminAccessToken();
      const response = await fetch(
        `${API}/admin/reports/sales.${format}?${query.toString()}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!response.ok) {
        throw new Error(`Export failed (${response.status}).`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `safarnama-sales-${from}-to-${to}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : text.error);
    } finally {
      setExporting("");
    }
  }

  function resetFilters() {
    setFrom(yearStart());
    setTo(today());
    setPackageId("");
    setDestinationId("");
    setStaffId("");
  }

  const totalTransactions = report?.payments?.length ?? 0;

  if (!localeReady) return null;

  if (!canView) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0d1726] p-10 text-center text-slate-400">
        <ShieldCheck className="mx-auto mb-3 h-9 w-9 text-slate-600" />
        {text.noPermission}
      </div>
    );
  }

  const breakdowns = [
    { title: text.month, data: report?.byMonth ?? [] },
    { title: text.packages, data: report?.byPackage ?? [] },
    { title: text.destinations, data: report?.byDestination ?? [] },
    { title: text.staffSales, data: report?.byStaff ?? [] },
  ];

  return (
    <main dir={rtl ? "rtl" : "ltr"} className="min-h-screen space-y-6 bg-[#080f1d] p-4 text-slate-100 md:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-blue-400">
            <BarChart3 size={18} />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">SAFARNAMA / ANALYTICS</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{text.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{text.subtitle}</p>
        </div>
        <button onClick={() => void loadReport()} disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#142238] px-4 py-2.5 text-sm font-medium hover:bg-[#1b2d47] disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          {text.refresh}
        </button>
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <Filter size={17} className="text-blue-400" /> {text.filters}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <label className="text-xs text-slate-400">
            {text.from}
            <input type="date" value={from} max={to} onChange={e => setFrom(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-white [color-scheme:dark]" />
          </label>
          <label className="text-xs text-slate-400">
            {text.to}
            <input type="date" value={to} min={from} max={today()} onChange={e => setTo(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-white [color-scheme:dark]" />
          </label>
          <select aria-label={text.package} value={packageId} onChange={e => setPackageId(e.target.value)}
            className="mt-auto rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-slate-200">
            <option value="">{text.package}</option>
            {packages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <select aria-label={text.destination} value={destinationId} onChange={e => setDestinationId(e.target.value)}
            className="mt-auto rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-slate-200">
            <option value="">{text.destination}</option>
            {destinations.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <select aria-label={text.staff} value={staffId} onChange={e => setStaffId(e.target.value)}
            className="mt-auto rounded-xl border border-white/10 bg-[#0b1423] px-3 py-2.5 text-sm text-slate-200">
            <option value="">{text.staff}</option>
            {staff.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={() => void loadReport()} disabled={loading}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">
            {text.apply}
          </button>
          <button onClick={resetFilters}
            className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5">
            {text.reset}
          </button>
          {canExport && (
            <>
              <button onClick={() => void exportReport("xlsx")} disabled={!!exporting}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50">
                <FileSpreadsheet size={16} /> {exporting === "xlsx" ? "..." : text.excel}
              </button>
              <button onClick={() => void exportReport("csv")} disabled={!!exporting}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50">
                <FileText size={16} /> {exporting === "csv" ? "..." : text.csv}
              </button>
            </>
          )}
        </div>
      </section>

      {notice && <p role="status" className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-300">{notice}</p>}
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <span>{error}</span>
          <button onClick={() => void loadReport()} className="font-semibold underline">{text.retry}</button>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#101a2b] p-10 text-center text-sm text-slate-400">
          <RefreshCw className="mx-auto mb-3 animate-spin" /> {text.loading}
        </div>
      )}

      {!loading && report && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {report.totalsByCurrency.map(item => (
              <div key={item.currency} className="rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-400">
                  {text.revenue} · {item.currency}
                  <TrendingUp size={18} className="text-emerald-400" />
                </div>
                <div className="text-2xl font-bold tracking-tight text-white">
                  {formatMoney(item.amount, item.currency)}
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5">
              <div className="mb-3 flex items-center gap-2 text-sm text-slate-400">
                <CalendarDays size={17} /> {text.transactions}
              </div>
              <div className="text-3xl font-bold tabular-nums">{totalTransactions.toLocaleString()}</div>
              <p className="mt-1 text-xs text-slate-500">{text.results}</p>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {breakdowns.map(section => {
              const max = Math.max(...section.data.map(item => Number(item.amount)), 0);
              return (
                <div key={section.title} className="rounded-2xl border border-white/[0.07] bg-[#101a2b] p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-semibold">{section.title}</h2>
                    <BarChart3 size={18} className="text-blue-400" />
                  </div>
                  {section.data.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">{text.empty}</p>
                  ) : (
                    <div className="space-y-4">
                      {section.data.map((item, index) => {
                        const amount = Number(item.amount);
                        const percent = max > 0 ? Math.max(2, amount / max * 100) : 0;
                        return (
                          <div key={`${item.label}-${index}`}>
                            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                              <span className="min-w-0 truncate text-slate-300">{item.label}</span>
                              <span className="shrink-0 font-semibold tabular-nums text-white">{amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#080f1d]">
                              <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                                style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}