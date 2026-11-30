"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus, Search, RefreshCw, Download, FileSpreadsheet,
  Pencil, Trash2, X, Save, Loader2, AlertCircle, ChevronLeft, ChevronRight
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Kind = "categories" | "tags";

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface ListResponse {
  items: TaxonomyItem[];
  meta?: { page: number; limit: number; total: number; pages: number };
}

const CONFIG = {
  categories: {
    endpoint: "blogCategories",
    title: "Blog Categories",
    description: "Organise travel articles into meaningful categories.",
    singular: "category",
  },
  tags: {
    endpoint: "blogTags",
    title: "Blog Tags",
    description: "Manage searchable labels for your travel articles.",
    singular: "tag",
  },
} as const;

function makeSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function BlogTaxonomyPage() {
  const [kind, setKind] = useState<Kind>("categories");
  const [items, setItems] = useState<TaxonomyItem[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaxonomyItem | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const config = CONFIG[kind];
  const inputClass = "w-full rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50";

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());

      const response = await adminApiRequest<ListResponse>(
        `/admin/resources/${config.endpoint}?${params.toString()}`
      );

      setItems(response.items ?? []);
      setMeta(response.meta ?? {
        page: 1,
        limit: 20,
        total: response.items?.length ?? 0,
        pages: 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to load ${config.singular}s.`);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.singular, page, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function changeKind(next: Kind) {
    setKind(next);
    setPage(1);
    setSearch("");
    setItems([]);
    setError("");
    setNotice("");
  }

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setModalOpen(true);
  }

  function openEdit(item: TaxonomyItem) {
    setEditing(item);
    setName(item.name);
    setSlug(item.slug);
    setDescription(item.description ?? "");
    setModalOpen(true);
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    const payload: Record<string, string | null> = {
      name: name.trim(),
      slug: makeSlug(slug || name),
    };

    if (kind === "categories") {
      payload.description = description.trim() || null;
    }

    try {
      if (editing) {
        await adminApiRequest(`/admin/resources/${config.endpoint}/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest(`/admin/resources/${config.endpoint}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      setNotice(editing ? `${config.singular} updated.` : `${config.singular} created.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to save ${config.singular}.`);
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(item: TaxonomyItem) {
    if (!window.confirm(`Soft-delete "${item.name}"?`)) return;
    setError("");
    setNotice("");

    try {
      await adminApiRequest(`/admin/resources/${config.endpoint}/${item.id}`, {
        method: "DELETE",
      });
      setNotice(`${config.singular} moved to deleted records.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to delete ${config.singular}.`);
    }
  }

  async function exportFile(format: "csv" | "xlsx") {
    try {
      const token = getAdminAccessToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const response = await fetch(
        `${baseUrl}/admin/resources/${config.endpoint}/export.${format}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `safarnama-blog-${kind}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  return (
    <div className="min-h-full space-y-6 bg-[#080e19] p-4 text-slate-200 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Content Management</p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Blog Categories & Tags</h1>
          <p className="mt-1 text-sm text-slate-500">Organise and label your travel content.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">
            <Plus size={16} /> New {config.singular}
          </button>
          <button onClick={() => exportFile("csv")} className={buttonClass}><Download size={15}/> CSV</button>
          <button onClick={() => exportFile("xlsx")} className={buttonClass}><FileSpreadsheet size={15}/> Excel</button>
          <button onClick={loadData} disabled={loading} className={buttonClass}><RefreshCw size={15} className={loading ? "animate-spin" : ""}/> Refresh</button>
        </div>
      </div>

      {notice && <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm text-blue-300">{notice}</div>}
      {error && <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-300"><AlertCircle size={16}/>{error}<button onClick={() => setError("")} className="ml-auto"><X size={15}/></button></div>}

      <div className="flex gap-2 rounded-2xl border border-white/[0.06] bg-[#111b2c] p-2">
        <button onClick={() => changeKind("categories")} className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${kind === "categories" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-white/[0.04]"}`}>Categories</button>
        <button onClick={() => changeKind("tags")} className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${kind === "tags" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-white/[0.04]"}`}>Tags</button>
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-[#111b2c] p-5">
        <p className="text-sm text-slate-500">{config.title}</p>
        <p className="mt-2 text-3xl font-bold text-white">{meta.total}</p>
        <p className="mt-1 text-xs text-slate-500">{config.description}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-[#111b2c] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
          <input value={search} onChange={e => {setSearch(e.target.value); setPage(1);}} placeholder={`Search ${config.singular}s by name or slug...`} className={`${inputClass} pl-9`}/>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111b2c]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead><tr className="border-b border-white/[0.06] bg-white/[0.02]">
              {["Name", "Slug", ...(kind === "categories" ? ["Description"] : []), "Created", "Actions"].map(label => <th key={label} className="px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? <tr><td colSpan={kind === "categories" ? 5 : 4} className="py-16 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin"/>Loading...</td></tr>
              : items.length === 0 ? <tr><td colSpan={kind === "categories" ? 5 : 4} className="py-16 text-center text-slate-500">No {config.singular}s found.</td></tr>
              : items.map(item => (
                <tr key={item.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-4 text-sm font-medium text-white">{item.name}</td>
                  <td className="px-5 py-4 text-xs text-blue-300">/{item.slug}</td>
                  {kind === "categories" && <td className="max-w-[260px] truncate px-5 py-4 text-sm text-slate-400">{item.description || "—"}</td>}
                  <td className="px-5 py-4 text-xs text-slate-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-5 py-4"><div className="flex gap-1">
                    <button title="Edit" onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 hover:bg-blue-500/10 hover:text-blue-400"><Pencil size={15}/></button>
                    <button title="Soft delete" onClick={() => deleteItem(item)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={15}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Showing {items.length ? (page - 1) * meta.limit + 1 : 0}–{(page - 1) * meta.limit + items.length} of {meta.total}</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)} className={buttonClass}><ChevronLeft size={15}/> Previous</button>
            <span className="px-2 text-xs text-slate-400">{page} / {Math.max(meta.pages, 1)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage(p => p + 1)} className={buttonClass}>Next <ChevronRight size={15}/></button>
          </div>
        </div>
      </div>

      {modalOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={() => !saving && setModalOpen(false)}>
        <form onSubmit={saveItem} onClick={e => e.stopPropagation()} className="w-full max-w-xl space-y-5 rounded-2xl border border-white/[0.08] bg-[#101a2a] p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div><p className="text-xs uppercase tracking-widest text-blue-400">{config.singular} editor</p><h2 className="mt-1 text-xl font-bold text-white">{editing ? `Edit ${config.singular}` : `Create ${config.singular}`}</h2></div>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18}/></button>
          </div>
          <div><label className="mb-1.5 block text-xs text-slate-400">Name *</label><input required value={name} onChange={e => {setName(e.target.value); if (!editing) setSlug(makeSlug(e.target.value));}} className={inputClass}/></div>
          <div><label className="mb-1.5 block text-xs text-slate-400">Slug *</label><input required value={slug} onChange={e => setSlug(makeSlug(e.target.value))} className={inputClass}/></div>
          {kind === "categories" && <div><label className="mb-1.5 block text-xs text-slate-400">Description</label><textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className={inputClass}/></div>}
          <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonClass}>Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">{saving ? <Loader2 size={15} className="animate-spin"/> : <Save size={15}/>} Save {config.singular}</button>
          </div>
        </form>
      </div>}
    </div>
  );
}
