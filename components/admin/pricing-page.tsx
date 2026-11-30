"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck, Plus, Search, RefreshCw, Pencil, Trash2,
  Download, X, LoaderCircle, AlertCircle, CalendarDays,
  Users, DollarSign
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type PackageOption = {
  id: string;
  slug: string;
  translations?: { locale: string; title: string }[];
};

type Pricing = {
  id: string;
  packageId: string;
  currency: string;
  adultPrice: number | string;
  childPrice: number | string;
  infantPrice?: number | string | null;
  validFrom: string;
  validTo: string;
  package?: PackageOption;
};

type Departure = {
  id: string;
  packageId: string;
  startDate: string;
  endDate: string;
  departureCity?: string | null;
  seatsTotal: number;
  seatsBooked: number;
  priceOverride?: number | string | null;
  currency: string;
  status: "SCHEDULED" | "OPEN" | "FULL" | "CANCELLED" | "COMPLETED";
  bookingDeadline?: string | null;
  package?: PackageOption;
};

type ApiList<T> = { items: T[] };

type PriceForm = {
  packageId: string;
  currency: string;
  adultPrice: string;
  childPrice: string;
  infantPrice: string;
  validFrom: string;
  validTo: string;
};

type DepartureForm = {
  packageId: string;
  startDate: string;
  endDate: string;
  departureCity: string;
  seatsTotal: string;
  priceOverride: string;
  currency: string;
  status: Departure["status"];
  bookingDeadline: string;
};

const initialPrice: PriceForm = {
  packageId: "", currency: "USD", adultPrice: "0",
  childPrice: "0", infantPrice: "", validFrom: "", validTo: "",
};

const initialDeparture: DepartureForm = {
  packageId: "", startDate: "", endDate: "", departureCity: "",
  seatsTotal: "20", priceOverride: "", currency: "USD",
  status: "SCHEDULED", bookingDeadline: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-700 bg-[#091321] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

function packageName(item?: PackageOption) {
  return item?.translations?.find((t) => t.locale === "en")?.title
    ?? item?.translations?.[0]?.title
    ?? item?.slug
    ?? "Unknown package";
}

function dateInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function toIsoDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric", month: "short", day: "numeric",
  }).format(date);
}

function money(value: number | string | null | undefined, currency: string) {
  const amount = Number(value ?? 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    SCHEDULED: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    OPEN: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    FULL: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    CANCELLED: "bg-red-500/10 text-red-300 border-red-500/20",
    COMPLETED: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status] ?? styles.SCHEDULED}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

function Field({
  label, value, onChange, type = "text", required, placeholder, min, step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: string;
  step?: string;
}) {
  return (
    <label className="block text-xs font-medium text-slate-400">
      {label}{required && <span className="ml-1 text-blue-400">*</span>}
      <input
        type={type}
        value={value}
        required={required}
        min={min}
        step={step}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

export default function PricingPage() {
  const [tab, setTab] = useState<"pricing" | "departures">("pricing");
  const [prices, setPrices] = useState<Pricing[]>([]);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPrice, setEditingPrice] = useState<Pricing | null>(null);
  const [editingDeparture, setEditingDeparture] = useState<Departure | null>(null);
  const [priceForm, setPriceForm] = useState<PriceForm>(initialPrice);
  const [departureForm, setDepartureForm] = useState<DepartureForm>(initialDeparture);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [exporting, setExporting] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ page: "1", limit: "100" });
      if (search.trim()) params.set("search", search.trim());
      if (tab === "departures" && statusFilter) {
        params.set("status", statusFilter);
      }

      const [priceResponse, departureResponse, packageResponse] = await Promise.all([
        adminApiRequest<ApiList<Pricing>>("/admin/resources/pricing?page=1&limit=100"),
        adminApiRequest<ApiList<Departure>>(`/admin/resources/departures?${params.toString()}`),
        adminApiRequest<ApiList<PackageOption>>("/admin/resources/packages?page=1&limit=100"),
      ]);

      setPrices(Array.isArray(priceResponse?.items) ? priceResponse.items : []);
      setDepartures(Array.isArray(departureResponse?.items) ? departureResponse.items : []);
      setPackages(Array.isArray(packageResponse?.items) ? packageResponse.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load pricing and availability.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, tab]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updatePrice = <K extends keyof PriceForm>(key: K, value: PriceForm[K]) => {
    setPriceForm((current) => ({ ...current, [key]: value }));
  };

  const updateDeparture = <K extends keyof DepartureForm>(
    key: K, value: DepartureForm[K]
  ) => {
    setDepartureForm((current) => ({ ...current, [key]: value }));
  };

  const openCreatePrice = () => {
    setEditingPrice(null);
    setEditingDeparture(null);
    setPriceForm({ ...initialPrice, packageId: packages[0]?.id ?? "" });
    setModalOpen(true);
  };

  const openEditPrice = (item: Pricing) => {
    setEditingPrice(item);
    setEditingDeparture(null);
    setPriceForm({
      packageId: item.packageId,
      currency: item.currency,
      adultPrice: String(item.adultPrice),
      childPrice: String(item.childPrice),
      infantPrice: item.infantPrice == null ? "" : String(item.infantPrice),
      validFrom: dateInput(item.validFrom),
      validTo: dateInput(item.validTo),
    });
    setModalOpen(true);
  };

  const openCreateDeparture = () => {
    setEditingDeparture(null);
    setEditingPrice(null);
    setDepartureForm({
      ...initialDeparture,
      packageId: packages[0]?.id ?? "",
    });
    setModalOpen(true);
  };

  const openEditDeparture = (item: Departure) => {
    setEditingDeparture(item);
    setEditingPrice(null);
    setDepartureForm({
      packageId: item.packageId,
      startDate: dateInput(item.startDate),
      endDate: dateInput(item.endDate),
      departureCity: item.departureCity ?? "",
      seatsTotal: String(item.seatsTotal),
      priceOverride: item.priceOverride == null ? "" : String(item.priceOverride),
      currency: item.currency ?? "USD",
      status: item.status,
      bookingDeadline: dateInput(item.bookingDeadline),
    });
    setModalOpen(true);
  };

  const savePrice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        packageId: priceForm.packageId,
        currency: priceForm.currency.trim().toUpperCase(),
        adultPrice: Number(priceForm.adultPrice),
        childPrice: Number(priceForm.childPrice),
        infantPrice: priceForm.infantPrice ? Number(priceForm.infantPrice) : null,
        validFrom: toIsoDate(priceForm.validFrom),
        validTo: toIsoDate(priceForm.validTo),
      };

      if (editingPrice) {
        await adminApiRequest(`/admin/resources/pricing/${editingPrice.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/pricing", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save pricing.");
    } finally {
      setSaving(false);
    }
  };

  const saveDeparture = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        packageId: departureForm.packageId,
        startDate: toIsoDate(departureForm.startDate),
        endDate: toIsoDate(departureForm.endDate),
        departureCity: departureForm.departureCity.trim() || null,
        seatsTotal: Number(departureForm.seatsTotal),
        priceOverride: departureForm.priceOverride
          ? Number(departureForm.priceOverride) : null,
        currency: departureForm.currency.trim().toUpperCase(),
        status: departureForm.status,
        bookingDeadline: departureForm.bookingDeadline
          ? toIsoDate(departureForm.bookingDeadline) : null,
      };

      if (editingDeparture) {
        await adminApiRequest(`/admin/resources/departures/${editingDeparture.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/departures", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save departure.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDeparture = async (item: Departure) => {
    if (!window.confirm(`Delete departure for "${packageName(item.package)}"?`)) return;

    setDeletingId(item.id);
    setError("");

    try {
      await adminApiRequest(`/admin/resources/departures/${item.id}`, {
        method: "DELETE",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete departure.");
    } finally {
      setDeletingId("");
    }
  };

  const exportFile = async (resource: "pricing" | "departures", format: "csv" | "xlsx") => {
    setExporting(`${resource}-${format}`);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const response = await fetch(
        `${baseUrl}/admin/resources/${resource}/export.${format}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${resource}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting("");
    }
  };

  const openDepartures = departures.filter((d) => d.status === "OPEN").length;
  const totalSeats = departures.reduce((sum, d) => sum + d.seatsTotal, 0);
  const bookedSeats = departures.reduce((sum, d) => sum + d.seatsBooked, 0);
  const availableSeats = departures.reduce(
    (sum, d) => sum + Math.max(0, d.seatsTotal - d.seatsBooked), 0
  );

  const activePrices = prices.filter((p) => {
    const now = new Date();
    return new Date(p.validFrom) <= now && new Date(p.validTo) >= now;
  }).length;

  const currentPrices = prices.filter((p) =>
    packageName(p.package).toLowerCase().includes(search.toLowerCase())
  );

  const currentDepartures = departures.filter((d) =>
    packageName(d.package).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-8" data-admin-enter>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-blue-400">
            <CalendarCheck size={14} />
            <span>INVENTORY MANAGEMENT</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Pricing & Availability
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage package rates, travel dates and seat availability.
          </p>
        </div>
        <button
          onClick={tab === "pricing" ? openCreatePrice : openCreateDeparture}
          disabled={packages.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          {tab === "pricing" ? "Add pricing" : "Add departure"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Price records", value: prices.length, icon: DollarSign },
          { label: "Currently valid rates", value: activePrices, icon: CalendarDays },
          { label: "Open departures", value: openDepartures, icon: CalendarCheck },
          { label: "Available seats", value: availableSeats, icon: Users },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800 bg-[#0d1626] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{item.label}</span>
              <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                <item.icon size={16} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">
              {loading ? "—" : item.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {packages.length === 0 && !loading && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-300">
          Create a tour package before adding pricing or departures.
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-800">
        <button
          onClick={() => { setTab("pricing"); setSearch(""); setStatusFilter(""); }}
          className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
            tab === "pricing"
              ? "border-blue-500 text-blue-300"
              : "border-transparent text-slate-500 hover:text-slate-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <DollarSign size={15} /> Package pricing
          </span>
        </button>
        <button
          onClick={() => { setTab("departures"); setSearch(""); setStatusFilter(""); }}
          className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
            tab === "departures"
              ? "border-blue-500 text-blue-300"
              : "border-transparent text-slate-500 hover:text-slate-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={15} /> Departures & seats
          </span>
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1626]">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {tab === "pricing" ? "Package price records" : "Departure schedules"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {tab === "pricing"
                ? "Package rates and their validity periods"
                : "Scheduled trips, capacity and booking availability"}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:w-56">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search package..."
                className="w-full rounded-xl border border-slate-700 bg-[#091321] py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            {tab === "departures" && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#091321] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="">All statuses</option>
                {["SCHEDULED", "OPEN", "FULL", "CANCELLED", "COMPLETED"].map((s) =>
                  <option key={s} value={s}>{s}</option>
                )}
              </select>
            )}

            <button
              onClick={() => void loadData()}
              disabled={loading}
              title="Refresh"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-3 py-2.5 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={() => void exportFile(tab, "csv")}
              disabled={Boolean(exporting)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <Download size={14} /> CSV
            </button>
            <button
              onClick={() => void exportFile(tab, "xlsx")}
              disabled={Boolean(exporting)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {tab === "pricing" ? (
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#0a1321] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Package</th>
                  <th className="px-5 py-4 font-semibold">Adult</th>
                  <th className="px-5 py-4 font-semibold">Child</th>
                  <th className="px-5 py-4 font-semibold">Infant</th>
                  <th className="px-5 py-4 font-semibold">Valid period</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loading ? (
                  <tr><td colSpan={6} className="py-16 text-center text-sm text-slate-500">
                    <LoaderCircle size={20} className="mx-auto mb-2 animate-spin text-blue-400" />
                    Loading pricing...
                  </td></tr>
                ) : currentPrices.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-slate-500">
                    No pricing records found.
                  </td></tr>
                ) : currentPrices.map((item) => (
                  <tr key={item.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-white">{packageName(item.package)}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{item.currency}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-white">{money(item.adultPrice, item.currency)}</td>
                    <td className="px-5 py-4 text-xs text-slate-300">{money(item.childPrice, item.currency)}</td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {item.infantPrice == null ? "—" : money(item.infantPrice, item.currency)}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {formatDate(item.validFrom)} – {formatDate(item.validTo)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => openEditPrice(item)}
                        title="Edit pricing"
                        className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                      >
                        <Pencil size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#0a1321] text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Package / city</th>
                  <th className="px-5 py-4 font-semibold">Travel dates</th>
                  <th className="px-5 py-4 font-semibold">Seat capacity</th>
                  <th className="px-5 py-4 font-semibold">Price override</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loading ? (
                  <tr><td colSpan={6} className="py-16 text-center text-sm text-slate-500">
                    <LoaderCircle size={20} className="mx-auto mb-2 animate-spin text-blue-400" />
                    Loading departures...
                  </td></tr>
                ) : currentDepartures.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-slate-500">
                    No departures found.
                  </td></tr>
                ) : currentDepartures.map((item) => {
                  const available = Math.max(0, item.seatsTotal - item.seatsBooked);
                  const percent = item.seatsTotal > 0
                    ? Math.min(100, (item.seatsBooked / item.seatsTotal) * 100) : 0;

                  return (
                    <tr key={item.id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-white">{packageName(item.package)}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{item.departureCity || "City not specified"}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-300">
                        {formatDate(item.startDate)}
                        <p className="mt-1 text-[11px] text-slate-500">to {formatDate(item.endDate)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                          <span>{item.seatsBooked} / {item.seatsTotal} booked</span>
                          <span className="text-emerald-300">{available} free</span>
                        </div>
                        <div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full rounded-full bg-blue-500" style={{ width: `${percent}%` }} />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-white">
                        {item.priceOverride == null ? "Package rate" : money(item.priceOverride, item.currency)}
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditDeparture(item)}
                            title="Edit departure"
                            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => void deleteDeparture(item)}
                            disabled={deletingId === item.id}
                            title="Delete departure"
                            className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                          >
                            {deletingId === item.id
                              ? <LoaderCircle size={14} className="animate-spin" />
                              : <Trash2 size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-[11px] text-slate-500">
          {tab === "pricing"
            ? `Showing ${currentPrices.length} price records`
            : `Showing ${currentDepartures.length} departures · ${bookedSeats} booked of ${totalSeats} total seats`}
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {editingPrice
                    ? "Edit package pricing"
                    : editingDeparture ? "Edit departure" :
                    tab === "pricing" ? "Add package pricing" : "Add departure"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingDeparture || (!editingPrice && tab === "departures")
                    ? "Departure schedule and seat availability"
                    : "Package rates and validity period"}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {editingPrice || (!editingDeparture && tab === "pricing") ? (
              <form onSubmit={savePrice}>
                <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                  <label className="block text-xs font-medium text-slate-400 sm:col-span-2">
                    Tour package <span className="text-blue-400">*</span>
                    <select
                      required
                      value={priceForm.packageId}
                      onChange={(e) => updatePrice("packageId", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select package</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>{packageName(p)}</option>
                      ))}
                    </select>
                  </label>
                  <Field label="Currency code" value={priceForm.currency} onChange={(v) => updatePrice("currency", v)} required placeholder="USD" />
                  <Field label="Adult price" type="number" min="0" step="0.01" value={priceForm.adultPrice} onChange={(v) => updatePrice("adultPrice", v)} required />
                  <Field label="Child price" type="number" min="0" step="0.01" value={priceForm.childPrice} onChange={(v) => updatePrice("childPrice", v)} required />
                  <Field label="Infant price (optional)" type="number" min="0" step="0.01" value={priceForm.infantPrice} onChange={(v) => updatePrice("infantPrice", v)} />
                  <Field label="Valid from" type="date" value={priceForm.validFrom} onChange={(v) => updatePrice("validFrom", v)} required />
                  <Field label="Valid until" type="date" value={priceForm.validTo} onChange={(v) => updatePrice("validTo", v)} required />
                </div>
                <div className="flex flex-col-reverse gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                  <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800">Cancel</button>
                  <button type="submit" disabled={saving || !packages.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
                    {saving && <LoaderCircle size={14} className="animate-spin" />}
                    {saving ? "Saving..." : editingPrice ? "Save changes" : "Create pricing"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={saveDeparture}>
                <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                  <label className="block text-xs font-medium text-slate-400 sm:col-span-2">
                    Tour package <span className="text-blue-400">*</span>
                    <select
                      required
                      value={departureForm.packageId}
                      onChange={(e) => updateDeparture("packageId", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select package</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>{packageName(p)}</option>
                      ))}
                    </select>
                  </label>
                  <Field label="Start date" type="date" value={departureForm.startDate} onChange={(v) => updateDeparture("startDate", v)} required />
                  <Field label="End date" type="date" value={departureForm.endDate} onChange={(v) => updateDeparture("endDate", v)} required />
                  <Field label="Departure city" value={departureForm.departureCity} onChange={(v) => updateDeparture("departureCity", v)} placeholder="e.g. Colombo" />
                  <Field label="Total seats" type="number" min="1" value={departureForm.seatsTotal} onChange={(v) => updateDeparture("seatsTotal", v)} required />
                  <Field label="Price override (optional)" type="number" min="0" step="0.01" value={departureForm.priceOverride} onChange={(v) => updateDeparture("priceOverride", v)} />
                  <Field label="Currency code" value={departureForm.currency} onChange={(v) => updateDeparture("currency", v)} required />
                  <Field label="Booking deadline (optional)" type="date" value={departureForm.bookingDeadline} onChange={(v) => updateDeparture("bookingDeadline", v)} />
                  <label className="block text-xs font-medium text-slate-400">
                    Departure status
                    <select
                      value={departureForm.status}
                      onChange={(e) => updateDeparture("status", e.target.value as Departure["status"])}
                      className={inputClass}
                    >
                      {["SCHEDULED", "OPEN", "FULL", "CANCELLED", "COMPLETED"].map((s) =>
                        <option key={s} value={s}>{s}</option>
                      )}
                    </select>
                  </label>
                  {editingDeparture && (
                    <div className="rounded-xl border border-slate-700 bg-[#091321] p-3 text-xs text-slate-400 sm:col-span-2">
                      Booked seats: <strong className="text-white">{editingDeparture.seatsBooked}</strong>
                      <span className="mx-2 text-slate-600">·</span>
                      Available seats: <strong className="text-emerald-300">{Math.max(0, editingDeparture.seatsTotal - editingDeparture.seatsBooked)}</strong>
                      <p className="mt-1 text-[11px] text-slate-500">Booked seats are controlled by booking records and cannot be edited here.</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col-reverse gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                  <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800">Cancel</button>
                  <button type="submit" disabled={saving || !packages.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
                    {saving && <LoaderCircle size={14} className="animate-spin" />}
                    {saving ? "Saving..." : editingDeparture ? "Save changes" : "Create departure"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}