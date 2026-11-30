"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, Download, Eye, X, LoaderCircle, AlertCircle,
  CalendarDays, Users, CreditCard, FileText, MessageSquare, Plus,
  ChevronLeft, ChevronRight, CheckCircle2, Clock, Plane, UserRound,
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Customer = {
  id: string; firstName: string; lastName: string; email: string; phone?: string;
};
type PackageOption = {
  id: string; slug: string; translations?: { locale: string; title: string }[];
};
type Departure = {
  id: string; packageId: string; startDate: string; endDate: string;
  seatsTotal: number; seatsBooked: number; status: string;
  currency: string; departureCity?: string | null; package?: PackageOption;
};
type Traveller = {
  id: string; passportName: string; dateOfBirth?: string; gender?: string;
  passportNumber?: string; passportExpiry?: string; email?: string;
  phone?: string; travellerType?: string;
};
type Booking = {
  id: string; reference: string; status: string; total: number | string;
  subtotal?: number | string; paidAmount: number | string;
  balanceAmount?: number | string; currency: string; createdAt: string;
  confirmedAt?: string; cancelledAt?: string; completedAt?: string;
  specialRequests?: string;
  user?: Customer;
  package?: PackageOption;
  departure?: Departure;
  travellers?: Traveller[];
  addons?: { id: string; name?: string; title?: string; quantity?: number; price?: number | string }[];
  payments?: { id: string; amount: number | string; currency: string; status: string; createdAt: string; method?: string }[];
  invoice?: { id: string; number?: string; status?: string };
  statusHistory?: { id: string; oldStatus: string; newStatus: string; note?: string; createdAt: string }[];
  notes?: { id: string; content: string; isPrivate: boolean; createdAt: string; author?: Customer }[];
  cancellationRequests?: { id: string; reason: string; status: string; requestedAt: string; reviewNotes?: string }[];
};
type ApiList<T> = { items: T[]; meta: { page: number; limit: number; total: number; pages: number } };

const statuses = ["PENDING", "CONFIRMED", "PAID", "COMPLETED", "CANCELLED"];
const statusStyle: Record<string, string> = {
  PENDING: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  CONFIRMED: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  PAID: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  COMPLETED: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  CANCELLED: "border-rose-500/20 bg-rose-500/10 text-rose-300",
};
const money = (value: number | string | undefined, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 })
    .format(Number(value ?? 0));
const date = (value?: string) => value
  ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
  : "—";
const packageTitle = (item?: PackageOption) =>
  item?.translations?.find(t => t.locale === "en")?.title ??
  item?.translations?.[0]?.title ?? item?.slug ?? "—";
const customerName = (user?: Customer) =>
  `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || "Unknown customer";

function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${statusStyle[status] ?? "border-slate-600 bg-slate-700/40 text-slate-300"}`}>{status.replaceAll("_", " ")}</span>;
}

export default function BookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [note, setNote] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewing, setReviewing] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [createData, setCreateData] = useState({
    userId: "", packageId: "", departureId: "", currency: "USD",
    passportName: "", dateOfBirth: "", gender: "MALE",
    travellerType: "ADULT", passportNumber: "", email: "", phone: "",
    specialRequests: "", termsAccepted: false,
  });

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      const result = await adminApiRequest<ApiList<Booking>>(`/admin/bookings?${params}`);
      setItems(result.items ?? []);
      setMeta(result.meta ?? { page, limit: 20, total: 0, pages: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { void loadBookings(); }, [loadBookings]);

  const openDetails = async (id: string) => {
    setSelected(null);
    setDetailLoading(true);
    setError("");
    try {
      const result = await adminApiRequest<Booking>(`/admin/bookings/${id}`);
      setSelected(result);
      setNextStatus("");
      setStatusNote("");
      setNote("");
      setReviewNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load booking details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const downloadFile = async (path: string, filename: string, key: string) => {
    setExporting(key);
    setError("");
    try {
      const token = getAdminAccessToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`Download failed (${response.status}).`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setExporting("");
    }
  };

  const exportBookings = (format: "csv" | "xlsx") =>
    downloadFile(`/admin/bookings/export.${format}${status ? `?status=${status}` : ""}`,
      `safarnama-bookings.${format}`, `export-${format}`);

  const changeBookingStatus = async () => {
    if (!selected || !nextStatus) return;
    setSaving(true);
    setError("");
    try {
      await adminApiRequest(`/admin/bookings/${selected.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus, note: statusNote.trim() || undefined }),
      });
      await openDetails(selected.id);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update booking status.");
    } finally {
      setSaving(false);
    }
  };

  const addBookingNote = async () => {
    if (!selected || note.trim().length < 2) return;
    setSaving(true);
    try {
      await adminApiRequest(`/admin/bookings/${selected.id}/notes`, {
        method: "POST",
        body: JSON.stringify({ content: note.trim(), isPrivate: true }),
      });
      setNote("");
      await openDetails(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add note.");
    } finally {
      setSaving(false);
    }
  };

  const reviewCancellation = async (id: string, approved: boolean) => {
    setReviewing(id);
    setError("");
    try {
      await adminApiRequest(`/admin/cancellations/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approved, notes: reviewNotes.trim() || undefined }),
      });
      setReviewNotes("");
      await openDetails(selected!.id);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to review cancellation.");
    } finally {
      setReviewing("");
    }
  };

  const openCreate = async () => {
    setCreateOpen(true);
    setError("");
    try {
      const [customerResult, packageResult, departureResult] = await Promise.all([
        adminApiRequest<ApiList<Customer>>("/admin/resources/customers?page=1&limit=100"),
        adminApiRequest<ApiList<PackageOption>>("/admin/resources/packages?page=1&limit=100"),
        adminApiRequest<ApiList<Departure>>("/admin/resources/departures?page=1&limit=100"),
      ]);
      setCustomers(customerResult.items ?? []);
      setPackages(packageResult.items ?? []);
      setDepartures(departureResult.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load booking form options.");
    }
  };

  const createBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!createData.termsAccepted) {
      setError("Customer terms acceptance must be recorded.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await adminApiRequest("/admin/bookings", {
        method: "POST",
        body: JSON.stringify({
          userId: createData.userId,
          booking: {
            packageId: createData.packageId,
            departureId: createData.departureId,
            currency: createData.currency,
            termsAccepted: true,
            specialRequests: createData.specialRequests || undefined,
            travellers: [{
              passportName: createData.passportName,
              dateOfBirth: createData.dateOfBirth,
              gender: createData.gender,
              travellerType: createData.travellerType,
              passportNumber: createData.passportNumber || undefined,
              email: createData.email || undefined,
              phone: createData.phone || undefined,
            }],
          },
        }),
      });
      setCreateOpen(false);
      setCreateData({
        userId: "", packageId: "", departureId: "", currency: "USD",
        passportName: "", dateOfBirth: "", gender: "MALE",
        travellerType: "ADULT", passportNumber: "", email: "", phone: "",
        specialRequests: "", termsAccepted: false,
      });
      setPage(1);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create booking.");
    } finally {
      setSaving(false);
    }
  };

  const availableTransitions = (current: string) => {
    const transitions: Record<string, string[]> = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["CANCELLED", "COMPLETED"],
      PAID: ["COMPLETED"],
      COMPLETED: [],
      CANCELLED: [],
    };
    return transitions[current] ?? [];
  };

  const statCards = [
    { label: "Total bookings", value: meta.total, icon: CalendarDays, color: "text-blue-400" },
    { label: "Pending", value: items.filter(b => b.status === "PENDING").length, icon: Clock, color: "text-amber-400" },
    { label: "Confirmed", value: items.filter(b => b.status === "CONFIRMED").length, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Paid", value: items.filter(b => b.status === "PAID").length, icon: CreditCard, color: "text-violet-400" },
  ];

  return (
    <div className="space-y-6 text-slate-100">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-400">Operations / Reservations</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Bookings Management</h1>
          <p className="mt-1 text-sm text-slate-400">Manage reservations, traveller details, payments and cancellation requests.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => void exportBookings("csv")} disabled={!!exporting} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50">
            <Download size={14} /> {exporting === "export-csv" ? "Exporting..." : "CSV"}
          </button>
          <button onClick={() => void exportBookings("xlsx")} disabled={!!exporting} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50">
            <Download size={14} /> {exporting === "export-xlsx" ? "Exporting..." : "Excel"}
          </button>
          <button onClick={() => void openCreate()} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500">
            <Plus size={15} /> Create booking
          </button>
        </div>
      </div>

      {error && <div className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}<button onClick={() => setError("")} className="ml-auto"><X size={16} /></button></div>}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map(card => (
          <div key={card.label} className="rounded-2xl border border-slate-800 bg-[#101a2a] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{card.label}</span>
              <card.icon size={17} className={card.color} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">{card.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#101a2a]">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search booking reference or customer email..." className="w-full rounded-xl border border-slate-700 bg-[#0a1321] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500" />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="rounded-xl border border-slate-700 bg-[#0a1321] px-3 py-2.5 text-sm text-slate-200 outline-none">
            <option value="">All statuses</option>
            {statuses.map(s => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
          </select>
          <button onClick={() => void loadBookings()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left">
            <thead className="bg-[#0a1321] text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Booking</th><th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Tour package</th><th className="px-4 py-4">Departure</th>
                <th className="px-4 py-4">Total</th><th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Created</th><th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr><td colSpan={8} className="py-16 text-center text-sm text-slate-400"><LoaderCircle className="mx-auto mb-2 animate-spin" size={22} />Loading bookings...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center text-sm text-slate-500">No bookings found for this search.</td></tr>
              ) : items.map(booking => (
                <tr key={booking.id} className="transition hover:bg-slate-800/30">
                  <td className="px-5 py-4"><p className="text-sm font-semibold text-white">{booking.reference}</p><p className="mt-1 text-[10px] text-slate-500">{booking.id.slice(0, 10)}</p></td>
                  <td className="px-4 py-4"><p className="text-sm text-slate-200">{customerName(booking.user)}</p><p className="mt-1 text-xs text-slate-500">{booking.user?.email ?? "—"}</p></td>
                  <td className="max-w-[190px] px-4 py-4"><p className="truncate text-sm text-slate-300">{packageTitle(booking.package)}</p></td>
                  <td className="px-4 py-4 text-xs text-slate-300">{date(booking.departure?.startDate)}</td>
                  <td className="px-4 py-4 text-sm font-medium text-white">{money(booking.total, booking.currency)}</td>
                  <td className="px-4 py-4"><StatusBadge status={booking.status} /></td>
                  <td className="px-4 py-4 text-xs text-slate-400">{date(booking.createdAt)}</td>
                  <td className="px-5 py-4 text-right"><button onClick={() => void openDetails(booking.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-blue-300 hover:border-blue-500/50 hover:bg-blue-500/10"><Eye size={14} /> View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-slate-800 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">Showing {items.length ? (page - 1) * meta.limit + 1 : 0}–{Math.min(page * meta.limit, meta.total)} of {meta.total} bookings</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage(p => Math.max(1, p - 1))} className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"><ChevronLeft size={16} /></button>
            <span className="text-xs text-slate-400">Page {page} of {Math.max(1, meta.pages)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage(p => p + 1)} className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      {detailLoading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"><div className="rounded-2xl border border-slate-700 bg-[#101a2a] px-8 py-6 text-center"><LoaderCircle className="mx-auto mb-3 animate-spin text-blue-400" size={26} /><p className="text-sm text-slate-300">Loading booking details...</p></div></div>}

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="admin-scrollbar h-full w-full max-w-3xl overflow-y-auto border-l border-slate-700 bg-[#0b1422] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0b1422]/95 px-5 py-4 backdrop-blur">
              <div><p className="text-[10px] uppercase tracking-[0.2em] text-blue-400">Booking details</p><h2 className="mt-1 text-lg font-semibold text-white">{selected.reference}</h2></div>
              <button onClick={() => setSelected(null)} className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"><X size={18} /></button>
            </div>
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#101a2a] p-4">
                <div><p className="text-xs text-slate-400">Booking total</p><p className="mt-1 text-2xl font-semibold text-white">{money(selected.total, selected.currency)}</p><p className="mt-1 text-xs text-slate-500">Paid: {money(selected.paidAmount, selected.currency)} · Balance: {money(selected.balanceAmount, selected.currency)}</p></div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                  <div className="mb-3 flex items-center gap-2 text-blue-300"><UserRound size={16} /><h3 className="text-sm font-semibold">Customer</h3></div>
                  <p className="text-sm text-white">{customerName(selected.user)}</p><p className="mt-1 break-all text-xs text-slate-400">{selected.user?.email}</p><p className="mt-1 text-xs text-slate-400">{selected.user?.phone ?? "No phone recorded"}</p>
                </section>
                <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                  <div className="mb-3 flex items-center gap-2 text-blue-300"><Plane size={16} /><h3 className="text-sm font-semibold">Tour & departure</h3></div>
                  <p className="text-sm text-white">{packageTitle(selected.package)}</p><p className="mt-1 text-xs text-slate-400">{date(selected.departure?.startDate)} – {date(selected.departure?.endDate)}</p><p className="mt-1 text-xs text-slate-400">Departure: {selected.departure?.departureCity ?? "As scheduled"}</p>
                </section>
              </div>

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white"><Users size={16} className="text-blue-300" /> Travellers ({selected.travellers?.length ?? 0})</h3>
                {(selected.travellers ?? []).length === 0 ? <p className="text-xs text-slate-500">No traveller details available.</p> : selected.travellers!.map((traveller, i) => (
                  <div key={traveller.id} className="border-t border-slate-800 py-3 first:border-0 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-medium text-slate-200">{i + 1}. {traveller.passportName}</p><span className="text-[10px] text-blue-300">{traveller.travellerType ?? "TRAVELLER"}</span></div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400 sm:grid-cols-3">
                      <span>DOB: {date(traveller.dateOfBirth)}</span><span>Gender: {traveller.gender ?? "—"}</span><span>Passport: {traveller.passportNumber ?? "—"}</span><span>Email: {traveller.email ?? "—"}</span><span>Phone: {traveller.phone ?? "—"}</span>
                    </div>
                  </div>
                ))}
              </section>

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white"><CreditCard size={16} className="text-blue-300" /> Payments ({selected.payments?.length ?? 0})</h3>
                {(selected.payments ?? []).length === 0 ? <p className="text-xs text-slate-500">No payment records.</p> : selected.payments!.map(payment => (
                  <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 py-3 first:border-0 first:pt-0">
                    <div><p className="text-sm text-slate-200">{payment.method ?? "Payment"}</p><p className="mt-1 text-xs text-slate-500">{date(payment.createdAt)}</p></div>
                    <div className="text-right"><p className="text-sm text-white">{money(payment.amount, payment.currency)}</p><StatusBadge status={payment.status} /></div>
                  </div>
                ))}
              </section>

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">Booking documents</h3>
                <div className="flex flex-wrap gap-2">
                  {(["invoice", "voucher", "itinerary"] as const).map(doc => (
                    <button key={doc} disabled={!!exporting} onClick={() => void downloadFile(`/admin/bookings/${selected.id}/${doc}.pdf`, `${selected.reference}-${doc}.pdf`, doc)} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs capitalize text-slate-300 hover:border-blue-500/50 hover:text-blue-300 disabled:opacity-50"><FileText size={14} />{exporting === doc ? "Preparing..." : doc}</button>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">Update booking status</h3>
                {availableTransitions(selected.status).length ? (
                  <div className="space-y-3">
                    <select value={nextStatus} onChange={e => setNextStatus(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#0a1321] px-3 py-2.5 text-sm text-white outline-none"><option value="">Select allowed transition</option>{availableTransitions(selected.status).map(s => <option key={s} value={s}>{s}</option>)}</select>
                    <input value={statusNote} onChange={e => setStatusNote(e.target.value)} placeholder="Optional status note" className="w-full rounded-lg border border-slate-700 bg-[#0a1321] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500" />
                    <button disabled={!nextStatus || saving} onClick={() => void changeBookingStatus()} className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40">{saving ? "Saving..." : "Update status"}</button>
                  </div>
                ) : <p className="text-xs text-slate-500">No further admin status transitions are available for this booking.</p>}
                <p className="mt-3 text-[10px] leading-5 text-slate-500">Payment workflow controls PAID status. Confirmation requires a recorded payment. Status transitions are validated by the server.</p>
              </section>

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white"><MessageSquare size={16} className="text-blue-300" /> Internal notes</h3>
                <div className="flex gap-2"><input value={note} onChange={e => setNote(e.target.value)} placeholder="Add a private note..." className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0a1321] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500" /><button disabled={saving || note.trim().length < 2} onClick={() => void addBookingNote()} className="rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white disabled:opacity-40">Add</button></div>
                {(selected.notes ?? []).map(n => <div key={n.id} className="mt-3 rounded-lg bg-[#0a1321] p-3"><p className="whitespace-pre-wrap text-sm text-slate-300">{n.content}</p><p className="mt-2 text-[10px] text-slate-500">{n.author ? customerName(n.author) : "Staff"} · {date(n.createdAt)} · {n.isPrivate ? "Private" : "Shared"}</p></div>)}
                {!selected.notes?.length && <p className="mt-3 text-xs text-slate-500">No notes have been added.</p>}
              </section>

              {(selected.cancellationRequests ?? []).length > 0 && <section className="rounded-xl border border-amber-500/20 bg-[#101a2a] p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">Cancellation requests</h3>
                {selected.cancellationRequests!.map(request => <div key={request.id} className="border-t border-slate-800 py-3 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2"><StatusBadge status={request.status} /><span className="text-[10px] text-slate-500">{date(request.requestedAt)}</span></div>
                  <p className="mt-2 text-sm text-slate-300">{request.reason}</p>
                  {request.reviewNotes && <p className="mt-1 text-xs text-slate-500">Review: {request.reviewNotes}</p>}
                  {["REQUESTED", "UNDER_REVIEW"].includes(request.status) && <div className="mt-3 space-y-2"><input value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} placeholder="Review notes (optional)" className="w-full rounded-lg border border-slate-700 bg-[#0a1321] px-3 py-2 text-xs text-white outline-none" /><div className="flex gap-2"><button disabled={!!reviewing} onClick={() => void reviewCancellation(request.id, true)} className="rounded-lg bg-emerald-600/90 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Approve cancellation</button><button disabled={!!reviewing} onClick={() => void reviewCancellation(request.id, false)} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-300 disabled:opacity-40">Reject</button></div></div>}
                </div>)}
              </section>}

              <section className="rounded-xl border border-slate-800 bg-[#101a2a] p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">Status history</h3>
                {(selected.statusHistory ?? []).length === 0 ? <p className="text-xs text-slate-500">No status history available.</p> : selected.statusHistory!.map(history => <div key={history.id} className="flex gap-3 border-t border-slate-800 py-3 first:border-0 first:pt-0"><div className="mt-1 h-2 w-2 rounded-full bg-blue-400" /><div><p className="text-xs text-slate-200">{history.oldStatus} → {history.newStatus}</p>{history.note && <p className="mt-1 text-xs text-slate-400">{history.note}</p>}<p className="mt-1 text-[10px] text-slate-500">{date(history.createdAt)}</p></div></div>)}
              </section>
            </div>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3" onMouseDown={e => { if (e.target === e.currentTarget) setCreateOpen(false); }}>
          <form onSubmit={createBooking} className="my-5 max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#101a2a] p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[0.2em] text-blue-400">Reservations</p><h2 className="mt-1 text-lg font-semibold text-white">Create manual booking</h2></div><button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-700 p-2 text-slate-300"><X size={17} /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-slate-400 sm:col-span-2">Customer<select required value={createData.userId} onChange={e => setCreateData(d => ({ ...d, userId: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white"><option value="">Select active customer</option>{customers.map(c => <option key={c.id} value={c.id}>{customerName(c)} — {c.email}</option>)}</select></label>
              <label className="text-xs text-slate-400 sm:col-span-2">Tour package<select required value={createData.packageId} onChange={e => setCreateData(d => ({ ...d, packageId: e.target.value, departureId: "" }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white"><option value="">Select package</option>{packages.map(p => <option key={p.id} value={p.id}>{packageTitle(p)}</option>)}</select></label>
              <label className="text-xs text-slate-400 sm:col-span-2">Departure<select required value={createData.departureId} onChange={e => { const dep = departures.find(d => d.id === e.target.value); setCreateData(d => ({ ...d, departureId: e.target.value, currency: dep?.currency ?? d.currency })); }} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white"><option value="">Select departure</option>{departures.filter(d => d.packageId === createData.packageId && !["FULL", "CANCELLED", "COMPLETED"].includes(d.status)).map(d => <option key={d.id} value={d.id}>{date(d.startDate)} – {date(d.endDate)} · {d.seatsTotal - d.seatsBooked} seats available</option>)}</select></label>
              <label className="text-xs text-slate-400">Currency<input required value={createData.currency} onChange={e => setCreateData(d => ({ ...d, currency: e.target.value.toUpperCase() }))} maxLength={3} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400">Traveller type<select value={createData.travellerType} onChange={e => setCreateData(d => ({ ...d, travellerType: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white"><option>ADULT</option><option>CHILD</option><option>INFANT</option></select></label>
              <label className="text-xs text-slate-400 sm:col-span-2">Passport name<input required minLength={2} value={createData.passportName} onChange={e => setCreateData(d => ({ ...d, passportName: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400">Date of birth<input required type="date" value={createData.dateOfBirth} onChange={e => setCreateData(d => ({ ...d, dateOfBirth: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400">Gender<select value={createData.gender} onChange={e => setCreateData(d => ({ ...d, gender: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white"><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></label>
              <label className="text-xs text-slate-400">Passport number<input value={createData.passportNumber} onChange={e => setCreateData(d => ({ ...d, passportNumber: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400">Email<input type="email" value={createData.email} onChange={e => setCreateData(d => ({ ...d, email: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400">Phone<input value={createData.phone} onChange={e => setCreateData(d => ({ ...d, phone: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="text-xs text-slate-400 sm:col-span-2">Special requests<textarea rows={2} value={createData.specialRequests} onChange={e => setCreateData(d => ({ ...d, specialRequests: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0a1321] p-3 text-sm text-white" /></label>
              <label className="flex items-start gap-2 text-xs text-slate-300 sm:col-span-2"><input required type="checkbox" checked={createData.termsAccepted} onChange={e => setCreateData(d => ({ ...d, termsAccepted: e.target.checked }))} className="mt-0.5 accent-blue-500" />Customer has accepted the booking terms and conditions.</label>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-slate-800 pt-4"><button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-700 px-4 py-2.5 text-xs text-slate-300">Cancel</button><button disabled={saving} type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50">{saving ? "Creating..." : "Create booking"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}