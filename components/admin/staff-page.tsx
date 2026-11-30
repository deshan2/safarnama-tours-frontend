"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Download,
  Pencil,
  X,
  ShieldCheck,
  Clock3,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type StaffStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

type StaffMember = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status: StaffStatus;
  createdAt: string;
  lastLoginAt?: string | null;
  userRoles?: Array<{
    id: string;
    status: string;
    role: { id: string; name: string };
  }>;
};

type Role = {
  id: string;
  name: string;
  description?: string | null;
  isSystem?: boolean;
  permissions?: Array<{
    id: string;
    roleId: string;
    permissionId: string;
    permission: {
      id: string;
      key: string;
      module: string;
      description?: string | null;
    };
  }>;
};

type Permission = {
  id: string;
  key: string;
  module: string;
  description?: string | null;
};

type LoginRecord = {
  id: string;
  success: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
  failureReason?: string | null;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
};

type ResourceResponse<T> = {
  items?: T[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

type Tab = "staff" | "roles" | "history";
type Locale = "en" | "ur" | "ar";

const PAGE_SIZE = 10;

const copy: Record<Locale, Record<string, string>> = {
  en: {
    title: "Staff & Roles",
    subtitle: "Manage staff accounts, access roles and authentication history.",
    staff: "Staff members",
    roles: "Roles & permissions",
    history: "Login history",
    search: "Search staff by name or email...",
    status: "All statuses",
    active: "Active",
    inactive: "Inactive",
    suspended: "Suspended",
    name: "Staff member",
    email: "Email",
    phone: "Phone",
    role: "Assigned roles",
    lastLogin: "Last login",
    actions: "Actions",
    edit: "Edit staff",
    save: "Save changes",
    cancel: "Cancel",
    firstName: "First name",
    lastName: "Last name",
    statusLabel: "Account status",
    noStaff: "No staff members found",
    noStaffHint: "No matching staff records were returned by the API.",
    loading: "Loading staff records...",
    retry: "Retry",
    records: "records",
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    permissions: "Permissions",
    roleName: "Role",
    description: "Description",
    system: "System role",
    permission: "Permission",
    loginResult: "Result",
    time: "Date & time",
    ip: "IP address",
    device: "Device / browser",
    success: "Successful",
    failed: "Failed",
    reason: "Failure reason",
    noRoles: "No roles found",
    noHistory: "No login history found",
    export: "Export",
    roleAssignment: "Assign a role",
    assign: "Assign role",
    close: "Close",
    updated: "Staff account updated successfully.",
    assigned: "Role assigned successfully.",
    confirm: "Are you sure you want to continue?",
    noPermission: "You do not have permission to view this section.",
    all: "All",
  },
  ur: {
    title: "عملہ اور کردار",
    subtitle: "عملے کے اکاؤنٹس، رسائی کے کردار اور لاگ ان کی تاریخ کا انتظام کریں۔",
    staff: "عملے کے ارکان",
    roles: "کردار اور اجازتیں",
    history: "لاگ ان کی تاریخ",
    search: "نام یا ای میل سے تلاش کریں...",
    status: "تمام حالتیں",
    active: "فعال",
    inactive: "غیر فعال",
    suspended: "معطل",
    name: "عملے کا رکن",
    email: "ای میل",
    phone: "فون",
    role: "تفویض کردہ کردار",
    lastLogin: "آخری لاگ ان",
    actions: "اعمال",
    edit: "عملہ ترمیم",
    save: "تبدیلیاں محفوظ کریں",
    cancel: "منسوخ",
    firstName: "پہلا نام",
    lastName: "آخری نام",
    statusLabel: "اکاؤنٹ کی حالت",
    noStaff: "عملے کے ارکان نہیں ملے",
    noStaffHint: "API سے کوئی مماثل ریکارڈ موصول نہیں ہوا۔",
    loading: "عملے کا ڈیٹا لوڈ ہو رہا ہے...",
    retry: "دوبارہ کوشش",
    records: "ریکارڈز",
    previous: "پچھلا",
    next: "اگلا",
    page: "صفحہ",
    of: "از",
    permissions: "اجازتیں",
    roleName: "کردار",
    description: "تفصیل",
    system: "سسٹم کردار",
    permission: "اجازت",
    loginResult: "نتیجہ",
    time: "تاریخ اور وقت",
    ip: "IP پتہ",
    device: "ڈیوائس / براؤزر",
    success: "کامیاب",
    failed: "ناکام",
    reason: "ناکامی کی وجہ",
    noRoles: "کوئی کردار نہیں ملا",
    noHistory: "لاگ ان کی تاریخ نہیں ملی",
    export: "ایکسپورٹ",
    roleAssignment: "کردار تفویض کریں",
    assign: "کردار تفویض کریں",
    close: "بند کریں",
    updated: "عملے کا اکاؤنٹ کامیابی سے اپ ڈیٹ ہوا۔",
    assigned: "کردار کامیابی سے تفویض ہوا۔",
    confirm: "کیا آپ جاری رکھنا چاہتے ہیں؟",
    noPermission: "اس حصے کو دیکھنے کی اجازت نہیں ہے۔",
    all: "تمام",
  },
  ar: {
    title: "الموظفون والأدوار",
    subtitle: "إدارة حسابات الموظفين وأدوار الوصول وسجل تسجيل الدخول.",
    staff: "الموظفون",
    roles: "الأدوار والصلاحيات",
    history: "سجل الدخول",
    search: "ابحث بالاسم أو البريد الإلكتروني...",
    status: "كل الحالات",
    active: "نشط",
    inactive: "غير نشط",
    suspended: "موقوف",
    name: "الموظف",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    role: "الأدوار المعينة",
    lastLogin: "آخر تسجيل دخول",
    actions: "الإجراءات",
    edit: "تعديل الموظف",
    save: "حفظ التغييرات",
    cancel: "إلغاء",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    statusLabel: "حالة الحساب",
    noStaff: "لم يتم العثور على موظفين",
    noStaffHint: "لم يتم إرجاع سجلات مطابقة من واجهة API.",
    loading: "جارٍ تحميل بيانات الموظفين...",
    retry: "إعادة المحاولة",
    records: "سجلات",
    previous: "السابق",
    next: "التالي",
    page: "صفحة",
    of: "من",
    permissions: "الصلاحيات",
    roleName: "الدور",
    description: "الوصف",
    system: "دور النظام",
    permission: "الصلاحية",
    loginResult: "النتيجة",
    time: "التاريخ والوقت",
    ip: "عنوان IP",
    device: "الجهاز / المتصفح",
    success: "ناجح",
    failed: "فاشل",
    reason: "سبب الفشل",
    noRoles: "لم يتم العثور على أدوار",
    noHistory: "لم يتم العثور على سجل دخول",
    export: "تصدير",
    roleAssignment: "تعيين دور",
    assign: "تعيين الدور",
    close: "إغلاق",
    updated: "تم تحديث حساب الموظف بنجاح.",
    assigned: "تم تعيين الدور بنجاح.",
    confirm: "هل تريد المتابعة؟",
    noPermission: "ليس لديك إذن لعرض هذا القسم.",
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
  return (
    permissions.includes("*") ||
    permissions.includes(permission) ||
    permissions.includes(`${permission.split(".")[0]}.*`)
  );
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#101b2b] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500";

const panelClass = "overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1726]";

export default function StaffPage() {
  const [tab, setTab] = useState<Tab>("staff");
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loginHistory, setLoginHistory] = useState<LoginRecord[]>([]);
  const [permissionsList, setPermissionsList] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [editItem, setEditItem] = useState<StaffMember | null>(null);
  const [roleTarget, setRoleTarget] = useState<StaffMember | null>(null);
  const [selectedRole, setSelectedRole] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    status: "ACTIVE" as StaffStatus,
  });
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);

  const text = copy[locale];
  const rtl = locale !== "en";
  const permissions = useMemo(() => readPermissions(), []);
  const canViewStaff = canAccess(permissions, "staff_roles.view");
  const canUpdateStaff = canAccess(permissions, "staff_roles.update");
  const canDeleteStaff = canAccess(permissions, "staff_roles.delete");
  const canAssignRoles = canUpdateStaff;
  const canExport = canAccess(permissions, "staff_roles.export");
  const canViewRoles = canViewStaff;
  const canManagePermissions = permissions.includes("*") &&
    canAccess(permissions, "staff_roles.update");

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
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      if (tab === "staff") {
        const response = await adminApiRequest<ResourceResponse<StaffMember>>(
          `/admin/resources/staff?${params.toString()}`
        );
        setStaff(Array.isArray(response?.items) ? response.items : []);

        const roleResponse = await adminApiRequest<ResourceResponse<Role>>(
          "/admin/resources/roles?page=1&limit=100"
        );
        setRoles(Array.isArray(roleResponse?.items) ? roleResponse.items : []);

        setTotalPages(Math.max(1, response?.meta?.pages ?? 1));
        setTotalRecords(response?.meta?.total ?? response?.items?.length ?? 0);
      } else if (tab === "roles") {
        const [roleResponse, permissionResponse] = await Promise.all([
          adminApiRequest<ResourceResponse<Role>>(
            `/admin/resources/roles?page=${page}&limit=${PAGE_SIZE}&search=${encodeURIComponent(search.trim())}`
          ),
          adminApiRequest<ResourceResponse<Permission>>(
            "/admin/resources/permissions?page=1&limit=200"
          ),
        ]);
        setRoles(Array.isArray(roleResponse?.items) ? roleResponse.items : []);
        setPermissionsList(
          Array.isArray(permissionResponse?.items) ? permissionResponse.items : []
        );
        setTotalPages(Math.max(1, roleResponse?.meta?.pages ?? 1));
        setTotalRecords(roleResponse?.meta?.total ?? roleResponse?.items?.length ?? 0);
      } else {
        const response = await adminApiRequest<ResourceResponse<LoginRecord>>(
          `/admin/resources/loginHistory?${params.toString()}`
        );
        setLoginHistory(Array.isArray(response?.items) ? response.items : []);
        setTotalPages(Math.max(1, response?.meta?.pages ?? 1));
        setTotalRecords(response?.meta?.total ?? response?.items?.length ?? 0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load staff data.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, tab]);

  useEffect(() => {
    if (localeReady) void loadData();
  }, [loadData, localeReady]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, tab]);

  function openEdit(item: StaffMember) {
    setEditItem(item);
    setForm({
      firstName: item.firstName ?? "",
      lastName: item.lastName ?? "",
      email: item.email ?? "",
      phone: item.phone ?? "",
      status: item.status,
    });
    setError("");
    setSuccess("");
  }

  async function saveStaff() {
    if (!editItem) return;
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      setError("First name, last name and email are required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await adminApiRequest(`/admin/resources/staff/${editItem.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          status: form.status,
        }),
      });
      setEditItem(null);
      setSuccess(text.updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update staff account.");
    } finally {
      setSaving(false);
    }
  }

  async function assignRole() {
    if (!roleTarget || !selectedRole) return;
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await adminApiRequest(`/admin/staff/${roleTarget.id}/roles`, {
        method: "POST",
        body: JSON.stringify({ roleId: selectedRole }),
      });
      setRoleTarget(null);
      setSelectedRole("");
      setSuccess(text.assigned);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to assign role.");
    } finally {
      setSaving(false);
    }
  }

  async function exportResource(format: "csv" | "xlsx") {
    setExporting(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const resource = tab === "staff" ? "staff" : tab === "roles" ? "roles" : "loginHistory";
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (search.trim()) params.set("search", search.trim());
      if (tab === "staff" && statusFilter !== "all") params.set("status", statusFilter);

      const response = await fetch(
        `${baseUrl}/admin/resources/${resource}/export.${format}?${params.toString()}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!response.ok) throw new Error(`Export failed (${response.status})`);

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
      setError(err instanceof Error ? err.message : "Unable to export records.");
    } finally {
      setExporting(false);
    }
  }

  async function togglePermission(role: Role, permission: Permission) {
    if (!canManagePermissions) return;

    const current = role.permissions?.find(
      (item) => item.permissionId === permission.id
    );

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (current) {
        await adminApiRequest(`/admin/resources/rolePermissions/${current.id}`, {
          method: "DELETE",
        });
      } else {
        await adminApiRequest("/admin/resources/rolePermissions", {
          method: "POST",
          body: JSON.stringify({ roleId: role.id, permissionId: permission.id }),
        });
      }
      setSuccess("Role permissions updated.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update permissions.");
    } finally {
      setSaving(false);
    }
  }

  const statusStyle = (status: string) => {
    if (status === "ACTIVE") return "bg-emerald-500/10 text-emerald-300";
    if (status === "SUSPENDED") return "bg-rose-500/10 text-rose-300";
    return "bg-slate-700/60 text-slate-300";
  };

  if (!localeReady) return null;

  if (!canViewStaff) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0d1726] p-10 text-center text-slate-400">
        <ShieldCheck className="mx-auto mb-3 h-9 w-9 text-slate-600" />
        {text.noPermission}
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={rtl ? "rtl" : "ltr"}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            <ShieldCheck className="h-4 w-4" />
            Administration
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {text.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">{text.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport && (
            <>
              <button
                onClick={() => void exportResource("csv")}
                disabled={exporting}
                className="rounded-xl border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="me-2 inline h-4 w-4" /> CSV
              </button>
              <button
                onClick={() => void exportResource("xlsx")}
                disabled={exporting}
                className="rounded-xl border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="me-2 inline h-4 w-4" /> Excel
              </button>
            </>
          )}
          <button
            onClick={() => void loadData()}
            disabled={loading}
            className="rounded-xl border border-slate-700 p-2.5 text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            title={text.retry}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {(error || success) && (
        <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          error
            ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
        }`}>
          {error ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{error || success}</span>
          <button onClick={() => { setError(""); setSuccess(""); }} className="ms-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-[#0c1524] p-1">
          {([
            ["staff", Users, text.staff],
            ["roles", ShieldCheck, text.roles],
            ["history", Clock3, text.history],
          ] as const).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => { setTab(key); setError(""); setSuccess(""); }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                tab === key ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          {totalRecords.toLocaleString()} {text.records}
        </span>
      </div>

      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={tab === "staff" ? text.search : "Search records..."}
          className={`${inputClass} ps-10`}
        />
      </div>

      {tab === "staff" && (
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={`${inputClass} max-w-[220px]`}
            aria-label={text.status}
          >
            <option value="all">{text.status}</option>
            <option value="ACTIVE">{text.active}</option>
            <option value="INACTIVE">{text.inactive}</option>
            <option value="SUSPENDED">{text.suspended}</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className={`${panelClass} flex items-center justify-center gap-3 py-20 text-sm text-slate-400`}>
          <RefreshCw className="h-4 w-4 animate-spin" />
          {text.loading}
        </div>
      ) : tab === "staff" ? (
        <div className={panelClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-start text-sm">
              <thead className="bg-[#111e30] text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">{text.name}</th>
                  <th className="px-5 py-3.5">{text.email}</th>
                  <th className="px-5 py-3.5">{text.role}</th>
                  <th className="px-5 py-3.5">{text.statusLabel}</th>
                  <th className="px-5 py-3.5">{text.lastLogin}</th>
                  <th className="px-5 py-3.5 text-end">{text.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {staff.map((item) => {
                  const activeRoles = item.userRoles?.filter((entry) => entry.status === "ACTIVE") ?? [];
                  const isSuperAdmin = activeRoles.some((entry) => entry.role.name === "Super Admin");

                  return (
                    <tr key={item.id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{item.firstName} {item.lastName}</div>
                        <div className="mt-1 text-xs text-slate-500">{item.phone || "—"}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-300">{item.email}</td>
                      <td className="px-5 py-4">
                        <div className="flex max-w-[220px] flex-wrap gap-1.5">
                          {activeRoles.length ? activeRoles.map((entry) => (
                            <span key={entry.id} className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-xs text-blue-300">
                              {entry.role.name}
                            </span>
                          )) : <span className="text-xs text-slate-500">—</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">{formatDate(item.lastLoginAt)}</td>
                      <td className="px-5 py-4 text-end">
                        <div className="inline-flex gap-2">
                          {canUpdateStaff && (!isSuperAdmin || permissions.includes("*")) && (
                            <>
                              <button
                                onClick={() => openEdit(item)}
                                className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                                title={text.edit}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => { setRoleTarget(item); setSelectedRole(""); setError(""); }}
                                className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                                title={text.roleAssignment}
                              >
                                <ShieldCheck className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {staff.length === 0 && (
            <div className="px-5 py-16 text-center">
              <Users className="mx-auto h-9 w-9 text-slate-600" />
              <p className="mt-3 font-medium text-slate-300">{text.noStaff}</p>
              <p className="mt-1 text-sm text-slate-500">{text.noStaffHint}</p>
            </div>
          )}
        </div>
      ) : tab === "roles" ? (
        <div className="space-y-4">
          {roles.length === 0 ? (
            <div className={`${panelClass} px-5 py-16 text-center text-slate-400`}>
              <ShieldCheck className="mx-auto mb-3 h-9 w-9 text-slate-600" />
              {text.noRoles}
            </div>
          ) : roles.map((role) => (
            <div key={role.id} className={panelClass}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
                <div>
                  <h2 className="font-semibold text-white">{role.name}</h2>
                  <p className="mt-1 text-sm text-slate-400">{role.description || "—"}</p>
                </div>
                {role.isSystem && (
                  <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                    {text.system}
                  </span>
                )}
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-3">
                {(role.permissions ?? []).map((entry) => (
                  <label key={entry.id} className="flex items-start gap-2 rounded-lg border border-slate-800 bg-[#101d2e] p-3 text-sm">
                    <input
                      type="checkbox"
                      checked
                      disabled={!canManagePermissions || saving}
                      onChange={() => void togglePermission(role, entry.permission)}
                      className="mt-1 accent-blue-500"
                    />
                    <span>
                      <span className="block text-slate-200">{entry.permission.key}</span>
                      <span className="mt-1 block text-xs text-slate-500">{entry.permission.description || entry.permission.module}</span>
                    </span>
                  </label>
                ))}
                {canManagePermissions && permissionsList
                  .filter((permission) => !(role.permissions ?? []).some((entry) => entry.permissionId === permission.id))
                  .map((permission) => (
                    <label key={permission.id} className="flex items-start gap-2 rounded-lg border border-slate-800 bg-[#101d2e] p-3 text-sm">
                      <input
                        type="checkbox"
                        checked={false}
                        disabled={saving}
                        onChange={() => void togglePermission(role, permission)}
                        className="mt-1 accent-blue-500"
                      />
                      <span>
                        <span className="block text-slate-200">{permission.key}</span>
                        <span className="mt-1 block text-xs text-slate-500">{permission.description || permission.module}</span>
                      </span>
                    </label>
                  ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={panelClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-start text-sm">
              <thead className="bg-[#111e30] text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">{text.name}</th>
                  <th className="px-5 py-3.5">{text.loginResult}</th>
                  <th className="px-5 py-3.5">{text.ip}</th>
                  <th className="px-5 py-3.5">{text.device}</th>
                  <th className="px-5 py-3.5">{text.reason}</th>
                  <th className="px-5 py-3.5">{text.time}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loginHistory.map((record) => (
                  <tr key={record.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">
                        {record.user ? `${record.user.firstName} ${record.user.lastName}` : "Unknown user"}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{record.user?.email || "—"}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        record.success ? "bg-emerald-500/10 text-emerald-300" : "bg-rose-500/10 text-rose-300"
                      }`}>
                        {record.success ? text.success : text.failed}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-300">{record.ipAddress || "—"}</td>
                    <td className="max-w-[220px] px-5 py-4 text-xs text-slate-400">
                      <span className="block truncate" title={record.userAgent || ""}>{record.userAgent || "—"}</span>
                    </td>
                    <td className="max-w-[180px] px-5 py-4 text-xs text-rose-300">{record.failureReason || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">{formatDate(record.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loginHistory.length === 0 && (
            <div className="px-5 py-16 text-center text-slate-400">
              <Clock3 className="mx-auto mb-3 h-9 w-9 text-slate-600" />
              {text.noHistory}
            </div>
          )}
        </div>
      )}

      {!loading && totalRecords > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0d1726] px-4 py-3">
          <p className="text-xs text-slate-500">
            {text.page} {page} {text.of} {totalPages} · {totalRecords.toLocaleString()} {text.records}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"
              aria-label={text.previous}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page >= totalPages}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"
              aria-label={text.next}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {editItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">{text.edit}</h2>
                <p className="mt-1 text-xs text-slate-500">{editItem.email}</p>
              </div>
              <button onClick={() => setEditItem(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800" title={text.close}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-400">
                {text.firstName}
                <input className={inputClass} value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} />
              </label>
              <label className="space-y-2 text-sm text-slate-400">
                {text.lastName}
                <input className={inputClass} value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} />
              </label>
              <label className="space-y-2 text-sm text-slate-400 sm:col-span-2">
                {text.email}
                <input type="email" className={inputClass} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
              </label>
              <label className="space-y-2 text-sm text-slate-400">
                {text.phone}
                <input className={inputClass} value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
              </label>
              <label className="space-y-2 text-sm text-slate-400">
                {text.statusLabel}
                <select className={inputClass} value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as StaffStatus }))}>
                  <option value="ACTIVE">{text.active}</option>
                  <option value="INACTIVE">{text.inactive}</option>
                  <option value="SUSPENDED">{text.suspended}</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 px-5 py-4">
              <button onClick={() => setEditItem(null)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300">{text.cancel}</button>
              <button onClick={() => void saveStaff()} disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
                {saving ? <RefreshCw className="me-2 inline h-4 w-4 animate-spin" /> : null}
                {text.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {roleTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">{text.roleAssignment}</h2>
                <p className="mt-1 text-xs text-slate-500">{roleTarget.firstName} {roleTarget.lastName}</p>
              </div>
              <button onClick={() => setRoleTarget(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800" title={text.close}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 p-5">
              <label className="text-sm text-slate-400">{text.roleName}</label>
              <select className={inputClass} value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)}>
                <option value="">Select a role...</option>
                {roles.length > 0 ? roles.filter((role) => role.name !== "Customer").map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                )) : null}
              </select>
              <p className="text-xs text-slate-500">Only existing roles can be assigned. Customer accounts require a separate onboarding workflow.</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 px-5 py-4">
              <button onClick={() => setRoleTarget(null)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300">{text.cancel}</button>
              <button onClick={() => void assignRole()} disabled={saving || !selectedRole} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
                {text.assign}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}