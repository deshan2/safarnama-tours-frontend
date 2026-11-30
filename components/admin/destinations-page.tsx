"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MapPin, Plus, Search, RefreshCw, Pencil, Trash2, Download,
  X, LoaderCircle, AlertCircle, Globe2, Star, Eye
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Translation = {
  id: string;
  locale: string;
  name: string;
  summary?: string | null;
  description?: string | null;
};

type Destination = {
  id: string;
  slug: string;
  country: string;
  region?: string | null;
  bestSeason?: string | null;
  visaInfo?: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  sortOrder: number;
  translations?: Translation[];
  createdAt?: string;
};

type DestinationResponse = {
  items: Destination[];
  meta?: { page: number; limit: number; total: number; pages: number };
};

type FormState = {
  slug: string;
  country: string;
  region: string;
  bestSeason: string;
  visaInfo: string;
  status: Destination["status"];
  isFeatured: boolean;
  sortOrder: string;
  name: string;
  summary: string;
  description: string;
};

const initialForm: FormState = {
  slug: "",
  country: "",
  region: "",
  bestSeason: "",
  visaInfo: "",
  status: "DRAFT",
  isFeatured: false,
  sortOrder: "0",
  name: "",
  summary: "",
  description: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-700 bg-[#091321] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

function destinationName(destination: Destination) {
  return (
    destination.translations?.find((item) => item.locale === "en")?.name ??
    destination.translations?.[0]?.name ??
    destination.slug
  );
}

function StatusBadge({ status }: { status: Destination["status"] }) {
  const styles = {
    PUBLISHED: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    DRAFT: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    ARCHIVED: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  };

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${styles[status]}`}>
      {status}
    </span>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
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

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [exporting, setExporting] = useState("");

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ page: "1", limit: "100" });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await adminApiRequest<DestinationResponse>(
        `/admin/resources/destinations?${params.toString()}`
      );

      setDestinations(Array.isArray(response?.items) ? response.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load destinations.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadDestinations();
  }, [loadDestinations]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (destination: Destination) => {
    const translation =
      destination.translations?.find((item) => item.locale === "en") ??
      destination.translations?.[0];

    setEditing(destination);
    setForm({
      slug: destination.slug ?? "",
      country: destination.country ?? "",
      region: destination.region ?? "",
      bestSeason: destination.bestSeason ?? "",
      visaInfo: destination.visaInfo ?? "",
      status: destination.status ?? "DRAFT",
      isFeatured: Boolean(destination.isFeatured),
      sortOrder: String(destination.sortOrder ?? 0),
      name: translation?.name ?? "",
      summary: translation?.summary ?? "",
      description: translation?.description ?? "",
    });
    setModalOpen(true);
  };

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const saveDestination = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        slug: form.slug.trim(),
        country: form.country.trim(),
        region: form.region.trim() || null,
        bestSeason: form.bestSeason.trim() || null,
        visaInfo: form.visaInfo.trim() || null,
        status: form.status,
        isFeatured: form.isFeatured,
        sortOrder: Number(form.sortOrder) || 0,
      };

      let destinationId = editing?.id;

      if (editing) {
        await adminApiRequest(`/admin/resources/destinations/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        const created = await adminApiRequest<Destination>(
          "/admin/resources/destinations",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );
        destinationId = created.id;
      }

      if (!destinationId) {
        throw new Error("Destination was saved, but its ID was not returned.");
      }

      const translationPayload = {
        destinationId,
        locale: "en",
        name: form.name.trim(),
        summary: form.summary.trim() || null,
        description: form.description.trim() || null,
      };

      const existingTranslation = editing?.translations?.find(
        (item) => item.locale === "en"
      );

      if (existingTranslation) {
        await adminApiRequest(
          `/admin/resources/destinationTranslations/${existingTranslation.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(translationPayload),
          }
        );
      } else {
        await adminApiRequest("/admin/resources/destinationTranslations", {
          method: "POST",
          body: JSON.stringify(translationPayload),
        });
      }

      setModalOpen(false);
      await loadDestinations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save destination.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDestination = async (destination: Destination) => {
    const confirmed = window.confirm(
      `Delete "${destinationName(destination)}"? This will soft-delete the destination.`
    );
    if (!confirmed) return;

    setDeletingId(destination.id);
    setError("");

    try {
      await adminApiRequest(`/admin/resources/destinations/${destination.id}`, {
        method: "DELETE",
      });
      await loadDestinations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete destination.");
    } finally {
      setDeletingId("");
    }
  };

  const exportFile = async (format: "csv" | "xlsx") => {
    setExporting(format);
    setError("");

    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const response = await fetch(
        `${baseUrl}/admin/resources/destinations/export.${format}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!response.ok) {
        throw new Error(`Export failed (${response.status}).`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `destinations.${format}`;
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

  const publishedCount = destinations.filter((item) => item.status === "PUBLISHED").length;
  const draftCount = destinations.filter((item) => item.status === "DRAFT").length;
  const featuredCount = destinations.filter((item) => item.isFeatured).length;

  return (
    <div className="space-y-6 pb-8" data-admin-enter>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-blue-400">
            <MapPin size={14} />
            <span>CONTENT MANAGEMENT</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Destinations
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage destination details, visibility and featured locations.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <Plus size={17} /> Add destination
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total destinations", value: destinations.length, icon: Globe2 },
          { label: "Published", value: publishedCount, icon: Eye },
          { label: "Drafts", value: draftCount, icon: MapPin },
          { label: "Featured", value: featuredCount, icon: Star },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800 bg-[#0d1626] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{item.label}</span>
              <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                <item.icon size={16} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">{loading ? "—" : item.value}</p>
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

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1626]">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">All destinations</h2>
            <p className="mt-1 text-xs text-slate-500">Search and manage destination records</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:w-56">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search destinations..."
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
              <option value="ARCHIVED">Archived</option>
            </select>
            <button
              onClick={() => void loadDestinations()}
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
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-[#0a1321] text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Destination</th>
                <th className="px-5 py-4 font-semibold">Country / Region</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Featured</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-sm text-slate-500">
                    <LoaderCircle size={20} className="mx-auto mb-2 animate-spin text-blue-400" />
                    Loading destinations...
                  </td>
                </tr>
              ) : destinations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <MapPin size={24} className="mx-auto mb-3 text-slate-600" />
                    <p className="text-sm font-medium text-slate-300">No destinations found</p>
                    <p className="mt-1 text-xs text-slate-500">Try another search or create a destination.</p>
                  </td>
                </tr>
              ) : destinations.map((destination) => (
                <tr key={destination.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-white">{destinationName(destination)}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{destination.slug}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-xs text-slate-300">{destination.country}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{destination.region || "—"}</p>
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={destination.status} /></td>
                  <td className="px-5 py-4">
                    {destination.isFeatured
                      ? <span className="inline-flex items-center gap-1 text-xs text-amber-300"><Star size={13} fill="currentColor" /> Featured</span>
                      : <span className="text-xs text-slate-600">No</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(destination)}
                        title="Edit destination"
                        className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => void deleteDestination(destination)}
                        disabled={deletingId === destination.id}
                        title="Delete destination"
                        className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                      >
                        {deletingId === destination.id
                          ? <LoaderCircle size={14} className="animate-spin" />
                          : <Trash2 size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-[11px] text-slate-500">
          Showing {destinations.length} destination{destinations.length === 1 ? "" : "s"}
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {editing ? "Edit destination" : "Create destination"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">Destination information · English translation</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveDestination}>
              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <Field label="Destination name (English)" value={form.name} onChange={(v) => updateField("name", v)} placeholder="e.g. Ella" required />
                <Field label="URL slug" value={form.slug} onChange={(v) => updateField("slug", v)} placeholder="e.g. ella" required />
                <Field label="Country" value={form.country} onChange={(v) => updateField("country", v)} placeholder="e.g. Sri Lanka" required />
                <Field label="Region" value={form.region} onChange={(v) => updateField("region", v)} placeholder="e.g. Uva Province" />
                <Field label="Best season" value={form.bestSeason} onChange={(v) => updateField("bestSeason", v)} placeholder="e.g. December – March" />
                <Field label="Display order" type="number" value={form.sortOrder} onChange={(v) => updateField("sortOrder", v)} />
                <label className="block text-xs font-medium text-slate-400">
                  Status
                  <select
                    value={form.status}
                    onChange={(event) => updateField("status", event.target.value as Destination["status"])}
                    className={inputClass}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </label>
                <label className="flex items-center gap-3 self-end rounded-xl border border-slate-700 bg-[#091321] p-3.5 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) => updateField("isFeatured", event.target.checked)}
                    className="h-4 w-4 accent-blue-500"
                  />
                  Mark as featured destination
                </label>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-400">
                    Short summary
                    <textarea
                      rows={2}
                      value={form.summary}
                      onChange={(event) => updateField("summary", event.target.value)}
                      placeholder="A short introduction to this destination..."
                      className={inputClass}
                    />
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-400">
                    Description
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(event) => updateField("description", event.target.value)}
                      placeholder="Describe the destination..."
                      className={inputClass}
                    />
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-400">
                    Visa information
                    <textarea
                      rows={2}
                      value={form.visaInfo}
                      onChange={(event) => updateField("visaInfo", event.target.value)}
                      placeholder="Optional visa information..."
                      className={inputClass}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {saving && <LoaderCircle size={14} className="animate-spin" />}
                  {saving ? "Saving..." : editing ? "Save changes" : "Create destination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}