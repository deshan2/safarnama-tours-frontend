"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, Plus, Pencil,
  Trash2, X, Loader2, AlertCircle, ChevronLeft, ChevronRight,
  TicketPercent, Gift, CalendarDays
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Tab = "coupons" | "offers";
type CouponType = "PERCENTAGE" | "FIXED_AMOUNT";
type CouponStatus = "ACTIVE" | "INACTIVE" | "EXPIRED";
type OfferStatus = "DRAFT" | "ACTIVE" | "SCHEDULED" | "EXPIRED" | "INACTIVE";

interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number | string;
  minAmount?: number | string | null;
  maxDiscount?: number | string | null;
  usageLimit?: number | null;
  usageCount?: number;
  perUserLimit?: number | null;
  validFrom: string;
  validTo: string;
  status: CouponStatus;
  createdAt?: string;
}

interface Offer {
  id: string;
  title: string;
  description?: string | null;
  status: OfferStatus;
  discountType?: CouponType | null;
  discountValue?: number | string | null;
  startsAt: string;
  endsAt: string;
  bannerUrl?: string | null;
  createdAt?: string;
}

interface ListResponse<T> {
  items: T[];
  meta?: { page: number; limit: number; total: number; pages: number };
}

const COUPON_STATUSES: CouponStatus[] = ["ACTIVE", "INACTIVE", "EXPIRED"];
const OFFER_STATUSES: OfferStatus[] = ["DRAFT", "ACTIVE", "SCHEDULED", "EXPIRED", "INACTIVE"];

const statusStyle: Record<string, string> = {
  ACTIVE: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  INACTIVE: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  EXPIRED: "border-rose-400/20 bg-rose-400/10 text-rose-300",
  DRAFT: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  SCHEDULED: "border-blue-400/20 bg-blue-400/10 text-blue-300",
};

const emptyForm = {
  code: "",
  type: "PERCENTAGE" as CouponType,
  value: "",
  minAmount: "",
  maxDiscount: "",
  usageLimit: "",
  perUserLimit: "",
  validFrom: "",
  validTo: "",
  couponStatus: "ACTIVE" as CouponStatus,
  title: "",
  description: "",
  offerStatus: "DRAFT" as OfferStatus,
  discountType: "" as "" | CouponType,
  discountValue: "",
  startsAt: "",
  endsAt: "",
  bannerUrl: "",
};

type FormState = typeof emptyForm;

function dateInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });
}

function numberOrNull(value: string) {
  return value.trim() === "" ? null : Number(value);
}

function displayDiscount(type?: CouponType | null, value?: number | string | null) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return type === "PERCENTAGE" ? `${amount}%` : amount.toFixed(2);
}

export default function CouponsOffersPage() {
  const [tab, setTab] = useState<Tab>("coupons");
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ ...emptyForm });

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50";
  const inputClass =
    "w-full rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
  const labelClass = "mb-1.5 block text-xs font-medium text-slate-400";

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const resource = tab === "coupons" ? "coupons" : "offers";
      if (tab === "coupons") {
        const response = await adminApiRequest<ListResponse<Coupon>>(
          `/admin/resources/${resource}?${params.toString()}`
        );
        setCoupons(response.items ?? []);
        setMeta(response.meta ?? {
          page: 1, limit: 20, total: response.items?.length ?? 0, pages: 1,
        });
      } else {
        const response = await adminApiRequest<ListResponse<Offer>>(
          `/admin/resources/${resource}?${params.toString()}`
        );
        setOffers(response.items ?? []);
        setMeta(response.meta ?? {
          page: 1, limit: 20, total: response.items?.length ?? 0, pages: 1,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, [tab, page, search, status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function switchTab(next: Tab) {
    setTab(next);
    setPage(1);
    setSearch("");
    setStatus("");
    setError("");
    setNotice("");
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEdit(item: Coupon | Offer) {
    setEditingId(item.id);
    if (tab === "coupons") {
      const coupon = item as Coupon;
      setForm({
        ...emptyForm,
        code: coupon.code,
        type: coupon.type,
        value: String(coupon.value),
        minAmount: coupon.minAmount == null ? "" : String(coupon.minAmount),
        maxDiscount: coupon.maxDiscount == null ? "" : String(coupon.maxDiscount),
        usageLimit: coupon.usageLimit == null ? "" : String(coupon.usageLimit),
        perUserLimit: coupon.perUserLimit == null ? "" : String(coupon.perUserLimit),
        validFrom: dateInput(coupon.validFrom),
        validTo: dateInput(coupon.validTo),
        couponStatus: coupon.status,
      });
    } else {
      const offer = item as Offer;
      setForm({
        ...emptyForm,
        title: offer.title,
        description: offer.description ?? "",
        offerStatus: offer.status,
        discountType: offer.discountType ?? "",
        discountValue: offer.discountValue == null ? "" : String(offer.discountValue),
        startsAt: dateInput(offer.startsAt),
        endsAt: dateInput(offer.endsAt),
        bannerUrl: offer.bannerUrl ?? "",
      });
    }
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  async function saveRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (tab === "coupons") {
      if (!form.code.trim() || !form.value || !form.validFrom || !form.validTo) {
        setError("Please complete the required coupon fields.");
        return;
      }
      if (new Date(form.validFrom) >= new Date(form.validTo)) {
        setError("Coupon end date must be after its start date.");
        return;
      }
      const amount = Number(form.value);
      if (!Number.isFinite(amount) || amount < 0 || (form.type === "PERCENTAGE" && amount > 100)) {
        setError("Enter a valid discount value. Percentage discounts cannot exceed 100.");
        return;
      }
      if (
        (form.usageLimit && (!Number.isInteger(Number(form.usageLimit)) || Number(form.usageLimit) < 0)) ||
        (form.perUserLimit && (!Number.isInteger(Number(form.perUserLimit)) || Number(form.perUserLimit) < 0))
      ) {
        setError("Usage limits must be non-negative whole numbers.");
        return;
      }
    } else {
      if (!form.title.trim() || !form.startsAt || !form.endsAt) {
        setError("Please complete the required offer fields.");
        return;
      }
      if (new Date(form.startsAt) >= new Date(form.endsAt)) {
        setError("Offer end date must be after its start date.");
        return;
      }
      if (form.discountValue && (
        !Number.isFinite(Number(form.discountValue)) ||
        Number(form.discountValue) < 0 ||
        (form.discountType === "PERCENTAGE" && Number(form.discountValue) > 100)
      )) {
        setError("Enter a valid offer discount value.");
        return;
      }
    }

    const payload = tab === "coupons"
      ? {
          code: form.code.trim().toUpperCase(),
          type: form.type,
          value: Number(form.value),
          minAmount: numberOrNull(form.minAmount),
          maxDiscount: numberOrNull(form.maxDiscount),
          usageLimit: numberOrNull(form.usageLimit),
          perUserLimit: numberOrNull(form.perUserLimit),
          validFrom: new Date(form.validFrom).toISOString(),
          validTo: new Date(form.validTo).toISOString(),
          status: form.couponStatus,
        }
      : {
          title: form.title.trim(),
          description: form.description.trim() || null,
          status: form.offerStatus,
          discountType: form.discountType || null,
          discountValue: numberOrNull(form.discountValue),
          startsAt: new Date(form.startsAt).toISOString(),
          endsAt: new Date(form.endsAt).toISOString(),
          bannerUrl: form.bannerUrl.trim() || null,
        };

    setSaving(true);
    try {
      const resource = tab === "coupons" ? "coupons" : "offers";
      await adminApiRequest(
        editingId
          ? `/admin/resources/${resource}/${editingId}`
          : `/admin/resources/${resource}`,
        {
          method: editingId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );
      setNotice(`${tab === "coupons" ? "Coupon" : "Offer"} ${editingId ? "updated" : "created"} successfully.`);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function archiveRecord(item: Coupon | Offer) {
    const name = tab === "coupons" ? (item as Coupon).code : (item as Offer).title;
    if (!window.confirm(`Archive "${name}"? This record will no longer appear in the active list.`)) return;

    setActionId(item.id);
    setError("");
    setNotice("");
    try {
      const resource = tab === "coupons" ? "coupons" : "offers";
      await adminApiRequest(`/admin/resources/${resource}/${item.id}`, { method: "DELETE" });
      setNotice(`${tab === "coupons" ? "Coupon" : "Offer"} archived successfully.`);
      if (editingId === item.id) setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to archive this record.");
    } finally {
      setActionId(null);
    }
  }

  async function exportData(format: "csv" | "xlsx") {
    setError("");
    try {
      const token = getAdminAccessToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const resource = tab === "coupons" ? "coupons" : "offers";
      const response = await fetch(`${baseUrl}/admin/resources/${resource}/export.${format}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${resource}-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const items = tab === "coupons" ? coupons : offers;
  const totalPages = Math.max(1, meta.pages || 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-2.5 text-amber-300">
              <TicketPercent className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">Coupons & Offers</h1>
              <p className="mt-1 text-sm text-slate-400">Manage promotional discounts and campaign offers</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportData("csv")} className={buttonClass}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button onClick={() => exportData("xlsx")} className={buttonClass}>
            <FileSpreadsheet className="h-4 w-4" /> Export Excel
          </button>
          <button onClick={loadData} disabled={loading} className={buttonClass}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300">
            <Plus className="h-4 w-4" /> Create {tab === "coupons" ? "coupon" : "offer"}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      <div className="flex gap-2 border-b border-white/[0.08]">
        <button onClick={() => switchTab("coupons")} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${tab === "coupons" ? "border-amber-400 text-amber-300" : "border-transparent text-slate-400 hover:text-white"}`}>
          <TicketPercent className="h-4 w-4" /> Coupons
        </button>
        <button onClick={() => switchTab("offers")} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${tab === "offers" ? "border-amber-400 text-amber-300" : "border-transparent text-slate-400 hover:text-white"}`}>
          <Gift className="h-4 w-4" /> Offers
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0d1726] p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={tab === "coupons" ? "Search coupon codes..." : "Search offer titles..."} className={`${inputClass} pl-9`} />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputClass} sm:w-52`}>
            <option value="">All statuses</option>
            {(tab === "coupons" ? COUPON_STATUSES : OFFER_STATUSES).map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{meta.total} {tab === "coupons" ? "coupons" : "offers"} found</span>
          <span>Page {meta.page || page} of {totalPages}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1726]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-xs uppercase tracking-wider text-slate-500">
              {tab === "coupons" ? (
                <tr>
                  <th className="px-4 py-4 font-medium">Coupon code</th>
                  <th className="px-4 py-4 font-medium">Discount</th>
                  <th className="px-4 py-4 font-medium">Usage</th>
                  <th className="px-4 py-4 font-medium">Validity</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 text-right font-medium">Actions</th>
                </tr>
              ) : (
                <tr>
                  <th className="px-4 py-4 font-medium">Offer</th>
                  <th className="px-4 py-4 font-medium">Discount</th>
                  <th className="px-4 py-4 font-medium">Schedule</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 text-right font-medium">Actions</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-14 text-center text-slate-400"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading records...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-14 text-center text-slate-500">No {tab} found. Create your first {tab === "coupons" ? "coupon" : "offer"} to get started.</td></tr>
              ) : tab === "coupons" ? (
                coupons.map((coupon) => (
                  <tr key={coupon.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-4 py-4">
                      <p className="font-semibold tracking-wide text-white">{coupon.code}</p>
                      <p className="mt-1 text-xs text-slate-500">Per user: {coupon.perUserLimit ?? "Unlimited"}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-amber-300">{displayDiscount(coupon.type, coupon.value)}</p>
                      <p className="mt-1 text-xs text-slate-500">Min. spend: {coupon.minAmount ?? "—"}</p>
                    </td>
                    <td className="px-4 py-4 text-slate-300">
                      {coupon.usageCount ?? 0} / {coupon.usageLimit ?? "∞"}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-400">
                      <div>{formatDate(coupon.validFrom)}</div>
                      <div className="mt-1">to {formatDate(coupon.validTo)}</div>
                    </td>
                    <td className="px-4 py-4"><span className={`rounded-full border px-2.5 py-1 text-xs ${statusStyle[coupon.status] ?? statusStyle.INACTIVE}`}>{coupon.status}</span></td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(coupon)} title="Edit coupon" className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"><Pencil className="h-4 w-4" /></button>
                        <button disabled={actionId === coupon.id} onClick={() => archiveRecord(coupon)} title="Archive coupon" className="rounded-lg p-2 text-rose-400 hover:bg-rose-400/10 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                offers.map((offer) => (
                  <tr key={offer.id} className="transition hover:bg-white/[0.02]">
                    <td className="max-w-[320px] px-4 py-4">
                      <p className="font-medium text-white">{offer.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{offer.description || "No description"}</p>
                    </td>
                    <td className="px-4 py-4 text-amber-300">{displayDiscount(offer.discountType, offer.discountValue)}</td>
                    <td className="px-4 py-4 text-xs text-slate-400">
                      <div>{formatDate(offer.startsAt)}</div>
                      <div className="mt-1">to {formatDate(offer.endsAt)}</div>
                    </td>
                    <td className="px-4 py-4"><span className={`rounded-full border px-2.5 py-1 text-xs ${statusStyle[offer.status] ?? statusStyle.INACTIVE}`}>{offer.status}</span></td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(offer)} title="Edit offer" className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"><Pencil className="h-4 w-4" /></button>
                        <button disabled={actionId === offer.id} onClick={() => archiveRecord(offer)} title="Archive offer" className="rounded-lg p-2 text-rose-400 hover:bg-rose-400/10 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-3">
          <p className="text-xs text-slate-500">Showing {items.length} of {meta.total} records</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className={buttonClass}><ChevronLeft className="h-4 w-4" /> Previous</button>
            <button disabled={page >= totalPages || loading} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className={buttonClass}>Next <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={() => !saving && setModalOpen(false)}>
          <div className="my-6 w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#111c2b] p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">{editingId ? "Edit" : "Create"} {tab === "coupons" ? "coupon" : "offer"}</h2>
                <p className="mt-1 text-sm text-slate-400">Fields marked with * are required</p>
              </div>
              <button disabled={saving} onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={saveRecord} className="space-y-4">
              {tab === "coupons" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label><span className={labelClass}>Coupon code *</span><input required maxLength={64} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={inputClass} placeholder="e.g. SUMMER2026" /></label>
                    <label><span className={labelClass}>Discount type *</span><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CouponType })} className={inputClass}><option value="PERCENTAGE">Percentage</option><option value="FIXED_AMOUNT">Fixed amount</option></select></label>
                    <label><span className={labelClass}>Discount value *</span><input required type="number" min="0" max={form.type === "PERCENTAGE" ? "100" : undefined} step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Minimum booking amount</span><input type="number" min="0" step="0.01" value={form.minAmount} onChange={(e) => setForm({ ...form, minAmount: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Maximum discount</span><input type="number" min="0" step="0.01" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Total usage limit</span><input type="number" min="0" step="1" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className={inputClass} placeholder="Unlimited" /></label>
                    <label><span className={labelClass}>Per-user usage limit</span><input type="number" min="0" step="1" value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })} className={inputClass} placeholder="Unlimited" /></label>
                    <label><span className={labelClass}>Status *</span><select value={form.couponStatus} onChange={(e) => setForm({ ...form, couponStatus: e.target.value as CouponStatus })} className={inputClass}>{COUPON_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                    <label><span className={labelClass}>Valid from *</span><input required type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Valid until *</span><input required type="date" min={form.validFrom || undefined} value={form.validTo} onChange={(e) => setForm({ ...form, validTo: e.target.value })} className={inputClass} /></label>
                  </div>
                  {editingId && <p className="text-xs text-slate-500">Usage count is system-managed and cannot be edited here.</p>}
                </>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="sm:col-span-2"><span className={labelClass}>Offer title *</span><input required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="Campaign title" /></label>
                    <label className="sm:col-span-2"><span className={labelClass}>Description</span><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} placeholder="Describe this offer..." /></label>
                    <label><span className={labelClass}>Discount type</span><select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as FormState["discountType"] })} className={inputClass}><option value="">No discount specified</option><option value="PERCENTAGE">Percentage</option><option value="FIXED_AMOUNT">Fixed amount</option></select></label>
                    <label><span className={labelClass}>Discount value</span><input type="number" min="0" max={form.discountType === "PERCENTAGE" ? "100" : undefined} step="0.01" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Status *</span><select value={form.offerStatus} onChange={(e) => setForm({ ...form, offerStatus: e.target.value as OfferStatus })} className={inputClass}>{OFFER_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                    <label><span className={labelClass}>Banner image URL</span><input type="url" value={form.bannerUrl} onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })} className={inputClass} placeholder="https://..." /></label>
                    <label><span className={labelClass}>Starts at *</span><input required type="date" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className={inputClass} /></label>
                    <label><span className={labelClass}>Ends at *</span><input required type="date" min={form.startsAt || undefined} value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className={inputClass} /></label>
                  </div>
                </>
              )}

              {error && <div className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
              <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] pt-4">
                <button type="button" disabled={saving} onClick={() => setModalOpen(false)} className={buttonClass}>Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-50">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}