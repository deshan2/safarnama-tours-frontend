"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Package, Plus, Search, RefreshCw, Pencil, Trash2, Download,
  X, LoaderCircle, AlertCircle, Star, MapPin, Eye
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Destination = {
  id: string;
  slug: string;
  country: string;
  translations?: { locale: string; name: string }[];
};

type Translation = {
  id: string;
  locale: string;
  title: string;
  overview?: string | null;
  description?: string | null;
};

type TourPackage = {
  id: string;
  destinationId: string;
  slug: string;
  type: string;
  durationDays: number;
  durationNights: number;
  groupSizeMin?: number | null;
  groupSizeMax?: number | null;
  departureCity?: string | null;
  basePrice: number | string;
  baseCurrency: string;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  isPopular: boolean;
  sortOrder: number;
  destination?: Destination;
  translations?: Translation[];
};

type FormState = {
  destinationId: string;
  slug: string;
  type: string;
  durationDays: string;
  durationNights: string;
  groupSizeMin: string;
  groupSizeMax: string;
  departureCity: string;
  basePrice: string;
  baseCurrency: string;
  status: TourPackage["status"];
  isFeatured: boolean;
  isPopular: boolean;
  sortOrder: string;
  title: string;
  overview: string;
  description: string;
};

const initialForm: FormState = {
  destinationId: "",
  slug: "",
  type: "DOMESTIC",
  durationDays: "1",
  durationNights: "0",
  groupSizeMin: "",
  groupSizeMax: "",
  departureCity: "",
  basePrice: "0",
  baseCurrency: "USD",
  status: "DRAFT",
  isFeatured: false,
  isPopular: false,
  sortOrder: "0",
  title: "",
  overview: "",
  description: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-700 bg-[#091321] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

function packageTitle(item: TourPackage) {
  return item.translations?.find((t) => t.locale === "en")?.title
    ?? item.translations?.[0]?.title
    ?? item.slug;
}

function destinationTitle(item?: Destination) {
  return item?.translations?.find((t) => t.locale === "en")?.name
    ?? item?.translations?.[0]?.name
    ?? item?.slug
    ?? "—";
}

function StatusBadge({ status }: { status: TourPackage["status"] }) {
  const styles: Record<string, string> = {
    PUBLISHED: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    DRAFT: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    UNPUBLISHED: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    ARCHIVED: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status] ?? styles.DRAFT}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

function Field({
  label, value, onChange, placeholder, required, type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block text-xs font-medium text-slate-400">
      {label}{required && <span className="ml-1 text-blue-400">*</span>}
      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </label>
  );
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [exporting, setExporting] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ page: "1", limit: "100" });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const [packageResponse, destinationResponse] = await Promise.all([
        adminApiRequest<{ items: TourPackage[] }>(
          `/admin/resources/packages?${params.toString()}`
        ),
        adminApiRequest<{ items: Destination[] }>(
          "/admin/resources/destinations?page=1&limit=100"
        ),
      ]);

      setPackages(Array.isArray(packageResponse?.items) ? packageResponse.items : []);
      setDestinations(Array.isArray(destinationResponse?.items) ? destinationResponse.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load packages.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...initialForm,
      destinationId: destinations[0]?.id ?? "",
    });
    setModalOpen(true);
  };

  const openEdit = (item: TourPackage) => {
    const translation =
      item.translations?.find((t) => t.locale === "en") ??
      item.translations?.[0];

    setEditing(item);
    setForm({
      destinationId: item.destinationId,
      slug: item.slug ?? "",
      type: item.type ?? "DOMESTIC",
      durationDays: String(item.durationDays ?? 1),
      durationNights: String(item.durationNights ?? 0),
      groupSizeMin: item.groupSizeMin == null ? "" : String(item.groupSizeMin),
      groupSizeMax: item.groupSizeMax == null ? "" : String(item.groupSizeMax),
      departureCity: item.departureCity ?? "",
      basePrice: String(item.basePrice ?? 0),
      baseCurrency: item.baseCurrency ?? "USD",
      status: item.status ?? "DRAFT",
      isFeatured: Boolean(item.isFeatured),
      isPopular: Boolean(item.isPopular),
      sortOrder: String(item.sortOrder ?? 0),
      title: translation?.title ?? "",
      overview: translation?.overview ?? "",
      description: translation?.description ?? "",
    });
    setModalOpen(true);
  };

  const savePackage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        destinationId: form.destinationId,
        slug: form.slug.trim(),
        type: form.type,
        durationDays: Number(form.durationDays),
        durationNights: Number(form.durationNights),
        groupSizeMin: form.groupSizeMin ? Number(form.groupSizeMin) : null,
        groupSizeMax: form.groupSizeMax ? Number(form.groupSizeMax) : null,
        departureCity: form.departureCity.trim() || null,
        basePrice: Number(form.basePrice),
        baseCurrency: form.baseCurrency.trim().toUpperCase(),
        status: form.status,
        isFeatured: form.isFeatured,
        isPopular: form.isPopular,
        sortOrder: Number(form.sortOrder) || 0,
      };

      let packageId = editing?.id;

      if (editing) {
        await adminApiRequest(`/admin/resources/packages/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        const created = await adminApiRequest<TourPackage>(
          "/admin/resources/packages",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );
        packageId = created.id;
      }

      if (!packageId) {
        throw new Error("Package was saved, but its ID was not returned.");
      }

      const translationPayload = {
        packageId,
        locale: "en",
        title: form.title.trim(),
        overview: form.overview.trim() || null,
        description: form.description.trim() || null,
      };

      const existingTranslation = editing?.translations?.find(
        (item) => item.locale === "en"
      );

      if (existingTranslation) {
        await adminApiRequest(
          `/admin/resources/packageTranslations/${existingTranslation.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(translationPayload),
          }
        );
      } else {
        await adminApiRequest("/admin/resources/packageTranslations", {
          method: "POST",
          body: JSON.stringify(translationPayload),
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save package.");
    } finally {
      setSaving(false);
    }
  };

  const deletePackage = async (item: TourPackage) => {
    if (!window.confirm(`Delete "${packageTitle(item)}"? This will soft-delete the package.`)) return;

    setDeletingId(item.id);
    setError("");

    try {
      await adminApiRequest(`/admin/resources/packages/${item.id}`, {
        method: "DELETE",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete package.");
    } finally {
      setDeletingId("");
    }
  };

  const exportFile = async (format: "csv" | "xlsx") => {
    setExporting(format);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const response = await fetch(
        `${baseUrl}/admin/resources/packages/export.${format}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `tour-packages.${format}`;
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

  const publishedCount = packages.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = packages.filter((p) => p.status === "DRAFT").length;
  const featuredCount = packages.filter((p) => p.isFeatured).length;

  return (
    <div className="space-y-6 pb-8" data-admin-enter>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-blue-400">
            <Package size={14} />
            <span>PRODUCT MANAGEMENT</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Tour Packages</h1>
          <p className="mt-2 text-sm text-slate-400">Manage tour products, destinations, pricing and visibility.</p>
        </div>
        <button
          onClick={openCreate}
          disabled={destinations.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} /> Add package
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total packages", value: packages.length, icon: Package },
          { label: "Published", value: publishedCount, icon: Eye },
          { label: "Drafts", value: draftCount, icon: MapPin },
          { label: "Featured", value: featuredCount, icon: Star },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800 bg-[#0d1626] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{item.label}</span>
              <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400"><item.icon size={16} /></span>
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">{loading ? "—" : item.value}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
        </div>
      )}

      {destinations.length === 0 && !loading && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-300">
          Create a destination before adding a tour package.
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1626]">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">All tour packages</h2>
            <p className="mt-1 text-xs text-slate-500">Search and manage your tour catalogue</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:w-56">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search packages..."
                className="w-full rounded-xl border border-slate-700 bg-[#091321] py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-xl border border-slate-700 bg-[#091321] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-blue-500"
            >
              <option value="">All statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="UNPUBLISHED">Unpublished</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <button
              onClick={() => void loadData()}
              disabled={loading}
              title="Refresh"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-3 py-2.5 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={() => void exportFile("csv")}
              disabled={Boolean(exporting)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <Download size={14} /> CSV
            </button>
            <button
              onClick={() => void exportFile("xlsx")}
              disabled={Boolean(exporting)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <Download size={14} /> Excel
            </button>
          </div>
        </div>

        <div className="admin-scrollbar overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#0a1321] text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Package</th>
                <th className="px-5 py-4 font-semibold">Destination</th>
                <th className="px-5 py-4 font-semibold">Duration</th>
                <th className="px-5 py-4 font-semibold">Base price</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr><td colSpan={6} className="py-16 text-center text-sm text-slate-500">
                  <LoaderCircle size={20} className="mx-auto mb-2 animate-spin text-blue-400" />
                  Loading packages...
                </td></tr>
              ) : packages.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-16 text-center">
                  <Package size={24} className="mx-auto mb-3 text-slate-600" />
                  <p className="text-sm font-medium text-slate-300">No packages found</p>
                  <p className="mt-1 text-xs text-slate-500">Try another search or create a package.</p>
                </td></tr>
              ) : packages.map((item) => (
                <tr key={item.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-white">{packageTitle(item)}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{item.slug} · {item.type.replaceAll("_", " ")}</p>
                    <div className="mt-1 flex gap-2">
                      {item.isFeatured && <span className="inline-flex items-center gap-1 text-[10px] text-amber-300"><Star size={11} fill="currentColor" /> Featured</span>}
                      {item.isPopular && <span className="text-[10px] text-blue-300">Popular</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-300">{destinationTitle(item.destination)}</td>
                  <td className="px-5 py-4 text-xs text-slate-300">{item.durationDays} days / {item.durationNights} nights</td>
                  <td className="px-5 py-4 text-xs font-medium text-white">
                    {new Intl.NumberFormat(undefined, { style: "currency", currency: item.baseCurrency || "USD", maximumFractionDigits: 2 }).format(Number(item.basePrice) || 0)}
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(item)} title="Edit package" className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => void deletePackage(item)} disabled={deletingId === item.id} title="Delete package" className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50">
                        {deletingId === item.id ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-800 px-5 py-3 text-[11px] text-slate-500">
          Showing {packages.length} package{packages.length === 1 ? "" : "s"}
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-white">{editing ? "Edit tour package" : "Create tour package"}</h2>
                <p className="mt-1 text-xs text-slate-500">Package details · English translation</p>
              </div>
              <button onClick={() => setModalOpen(false)} disabled={saving} aria-label="Close form" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={18} /></button>
            </div>

            <form onSubmit={savePackage}>
              <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
                <div className="sm:col-span-2 lg:col-span-3">
                  <Field label="Package title (English)" value={form.title} onChange={(v) => updateField("title", v)} placeholder="e.g. Explore the Hill Country" required />
                </div>
                <Field label="URL slug" value={form.slug} onChange={(v) => updateField("slug", v)} placeholder="explore-hill-country" required />
                <label className="block text-xs font-medium text-slate-400">
                  Destination <span className="text-blue-400">*</span>
                  <select required value={form.destinationId} onChange={(e) => updateField("destinationId", e.target.value)} className={inputClass}>
                    <option value="">Select destination</option>
                    {destinations.map((d) => <option key={d.id} value={d.id}>{destinationTitle(d)} · {d.country}</option>)}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-400">
                  Package type
                  <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className={inputClass}>
                    {["DOMESTIC", "INTERNATIONAL", "HONEYMOON", "ADVENTURE", "FAMILY", "GROUP", "CUSTOM"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}
                  </select>
                </label>
                <Field label="Duration (days)" type="number" value={form.durationDays} onChange={(v) => updateField("durationDays", v)} required />
                <Field label="Duration (nights)" type="number" value={form.durationNights} onChange={(v) => updateField("durationNights", v)} required />
                <Field label="Minimum group size" type="number" value={form.groupSizeMin} onChange={(v) => updateField("groupSizeMin", v)} />
                <Field label="Maximum group size" type="number" value={form.groupSizeMax} onChange={(v) => updateField("groupSizeMax", v)} />
                <Field label="Departure city" value={form.departureCity} onChange={(v) => updateField("departureCity", v)} placeholder="e.g. Colombo" />
                <Field label="Base price" type="number" value={form.basePrice} onChange={(v) => updateField("basePrice", v)} required />
                <Field label="Currency code" value={form.baseCurrency} onChange={(v) => updateField("baseCurrency", v)} placeholder="USD" required />
                <Field label="Display order" type="number" value={form.sortOrder} onChange={(v) => updateField("sortOrder", v)} />
                <label className="block text-xs font-medium text-slate-400">
                  Status
                  <select value={form.status} onChange={(e) => updateField("status", e.target.value as TourPackage["status"])} className={inputClass}>
                    {["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <div className="flex flex-wrap gap-4 rounded-xl border border-slate-700 bg-[#091321] p-3.5 sm:col-span-2 lg:col-span-3">
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input type="checkbox" checked={form.isFeatured} onChange={(e) => updateField("isFeatured", e.target.checked)} className="h-4 w-4 accent-blue-500" />
                    Featured package
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input type="checkbox" checked={form.isPopular} onChange={(e) => updateField("isPopular", e.target.checked)} className="h-4 w-4 accent-blue-500" />
                    Popular package
                  </label>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-medium text-slate-400">
                    Overview
                    <textarea rows={2} value={form.overview} onChange={(e) => updateField("overview", e.target.value)} placeholder="Short package overview..." className={inputClass} />
                  </label>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-medium text-slate-400">
                    Description
                    <textarea rows={4} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Detailed package description..." className={inputClass} />
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800">Cancel</button>
                <button type="submit" disabled={saving || destinations.length === 0} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
                  {saving && <LoaderCircle size={14} className="animate-spin" />}
                  {saving ? "Saving..." : editing ? "Save changes" : "Create package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}