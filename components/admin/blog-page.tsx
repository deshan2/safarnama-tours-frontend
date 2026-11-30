"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, Plus, Eye, Pencil,
  Trash2, X, Save, Loader2, AlertCircle, ChevronLeft, ChevronRight,
  Image as ImageIcon, Star
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type ContentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

interface BlogTranslation {
  id: string;
  blogPostId: string;
  locale: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  body: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

interface BlogPost {
  id: string;
  authorId: string;
  categoryId?: string | null;
  title: string;
  slug: string;
  excerpt?: string | null;
  body: string;
  coverImage?: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  publishedAt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt: string;
  category?: BlogCategory | null;
  translations?: BlogTranslation[];
}

interface BlogResponse {
  items: BlogPost[];
  meta: { page: number; limit: number; total: number; pages: number };
}

const STATUSES: ContentStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

function slugify(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function dateLabel(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [selected, setSelected] = useState<BlogPost | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [postStatus, setPostStatus] = useState<ContentStatus>("DRAFT");
  const [isFeatured, setIsFeatured] = useState(false);
  const [publishedAt, setPublishedAt] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const [postResponse, categoryResponse] = await Promise.all([
        adminApiRequest<BlogResponse>(`/admin/resources/blog?${params.toString()}`),
        adminApiRequest<{ items: BlogCategory[] }>("/admin/resources/blogCategories?page=1&limit=100"),
      ]);

      setPosts(postResponse.items ?? []);
      setMeta(postResponse.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
      setCategories(categoryResponse.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load blog posts.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setBody("");
    setCoverImage("");
    setCategoryId("");
    setPostStatus("DRAFT");
    setIsFeatured(false);
    setPublishedAt("");
    setMetaTitle("");
    setMetaDescription("");
  }

  function openCreate() {
    resetForm();
    setModalOpen(true);
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt ?? "");
    setBody(post.body);
    setCoverImage(post.coverImage ?? "");
    setCategoryId(post.categoryId ?? "");
    setPostStatus(post.status);
    setIsFeatured(post.isFeatured);
    setPublishedAt(post.publishedAt ? post.publishedAt.slice(0, 16) : "");
    setMetaTitle(post.metaTitle ?? "");
    setMetaDescription(post.metaDescription ?? "");
    setModalOpen(true);
  }

  async function savePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError("Title and body are required.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      title: title.trim(),
      slug: slugify(slug || title),
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      coverImage: coverImage.trim() || null,
      categoryId: categoryId || null,
      status: postStatus,
      isFeatured,
      publishedAt: postStatus === "PUBLISHED"
        ? (publishedAt ? new Date(publishedAt).toISOString() : new Date().toISOString())
        : null,
      metaTitle: metaTitle.trim() || null,
      metaDescription: metaDescription.trim() || null,
    };

    try {
      if (editing) {
        await adminApiRequest(`/admin/resources/blog/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/blog", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      resetForm();
      setNotice(editing ? "Blog post updated." : "Blog post created.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save blog post.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(post: BlogPost) {
    if (!window.confirm(`Soft-delete "${post.title}"?`)) return;
    setError("");
    try {
      await adminApiRequest(`/admin/resources/blog/${post.id}`, { method: "DELETE" });
      setNotice("Blog post moved to deleted records.");
      if (selected?.id === post.id) setSelected(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete blog post.");
    }
  }

  async function exportFile(format: "csv" | "xlsx") {
    try {
      const token = getAdminAccessToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const response = await fetch(`${baseUrl}/admin/resources/blog/export.${format}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`Export failed (${response.status})`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `safarnama-blog-posts.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const cardClass = "rounded-2xl border border-white/[0.06] bg-[#111b2c] p-5";
  const inputClass = "w-full rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="min-h-full space-y-6 bg-[#080e19] p-4 text-slate-200 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Content Management</p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Blog & CMS</h1>
          <p className="mt-1 text-sm text-slate-500">Create, edit and manage travel stories and articles.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">
            <Plus size={16} /> New Post
          </button>
          <button onClick={() => exportFile("csv")} className={buttonClass}><Download size={15} /> CSV</button>
          <button onClick={() => exportFile("xlsx")} className={buttonClass}><FileSpreadsheet size={15} /> Excel</button>
          <button onClick={loadData} disabled={loading} className={buttonClass}>
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {notice && <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm text-blue-300">{notice}</div>}
      {error && <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-300"><AlertCircle size={16} />{error}<button onClick={() => setError("")} className="ml-auto"><X size={15}/></button></div>}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total posts", value: meta.total },
          { label: "Published on current page", value: posts.filter(p => p.status === "PUBLISHED").length },
          { label: "Drafts on current page", value: posts.filter(p => p.status === "DRAFT").length },
        ].map(item => (
          <div key={item.label} className={cardClass}>
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className={`${cardClass} flex flex-col gap-3 sm:flex-row`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search title, slug or content..." className={`${inputClass} pl-9`} />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className={`${inputClass} sm:max-w-[200px]`}>
          <option value="">All statuses</option>
          {STATUSES.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>

      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead><tr className="border-b border-white/[0.06] bg-white/[0.02]">
              {["Article", "Category", "Status", "Featured", "Published", "Actions"].map(h => (
                <th key={h} className="px-4 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? <tr><td colSpan={6} className="py-16 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" />Loading posts...</td></tr>
              : posts.length === 0 ? <tr><td colSpan={6} className="py-16 text-center text-slate-500">No blog posts found.</td></tr>
              : posts.map(post => (
                <tr key={post.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-white/[0.04]">
                        {post.coverImage ? <img src={post.coverImage} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="m-auto mt-3 text-slate-600" size={18}/>}
                      </div>
                      <div><p className="max-w-[280px] truncate text-sm font-medium text-white">{post.title}</p><p className="mt-1 text-xs text-slate-500">/{post.slug}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-400">{post.category?.name ?? "Uncategorized"}</td>
                  <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${post.status === "PUBLISHED" ? "bg-emerald-500/10 text-emerald-400" : post.status === "ARCHIVED" ? "bg-slate-500/10 text-slate-400" : "bg-amber-500/10 text-amber-400"}`}>{post.status}</span></td>
                  <td className="px-4 py-4">{post.isFeatured ? <span className="inline-flex items-center gap-1 text-xs text-amber-300"><Star size={13}/> Featured</span> : <span className="text-xs text-slate-600">—</span>}</td>
                  <td className="px-4 py-4 text-xs text-slate-400">{dateLabel(post.publishedAt)}</td>
                  <td className="px-4 py-4"><div className="flex gap-1">
                    <button title="View" onClick={() => setSelected(post)} className="rounded-lg p-2 text-slate-400 hover:bg-blue-500/10 hover:text-blue-400"><Eye size={15}/></button>
                    <button title="Edit" onClick={() => openEdit(post)} className="rounded-lg p-2 text-slate-400 hover:bg-blue-500/10 hover:text-blue-400"><Pencil size={15}/></button>
                    <button title="Delete" onClick={() => deletePost(post)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={15}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Showing {posts.length ? (page - 1) * meta.limit + 1 : 0}–{(page - 1) * meta.limit + posts.length} of {meta.total}</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)} className={buttonClass}><ChevronLeft size={15}/> Previous</button>
            <span className="px-2 text-xs text-slate-400">{page} / {Math.max(meta.pages, 1)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage(p => p + 1)} className={buttonClass}>Next <ChevronRight size={15}/></button>
          </div>
        </div>
      </div>

      {modalOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6" onClick={() => !saving && setModalOpen(false)}>
        <form onSubmit={savePost} onClick={e => e.stopPropagation()} className="max-h-[92vh] w-full max-w-4xl space-y-5 overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#101a2a] p-5 shadow-2xl sm:p-7">
          <div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-widest text-blue-400">Blog editor</p><h2 className="mt-1 text-xl font-bold text-white">{editing ? "Edit article" : "Create article"}</h2></div><button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18}/></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="mb-1.5 block text-xs text-slate-400">Title *</label><input required value={title} onChange={e => {setTitle(e.target.value); if (!editing) setSlug(slugify(e.target.value));}} className={inputClass}/></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">Slug *</label><input required value={slug} onChange={e => setSlug(slugify(e.target.value))} className={inputClass}/></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">Category</label><select value={categoryId} onChange={e => setCategoryId(e.target.value)} className={inputClass}><option value="">Uncategorized</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div className="sm:col-span-2"><label className="mb-1.5 block text-xs text-slate-400">Excerpt</label><textarea rows={2} value={excerpt} onChange={e => setExcerpt(e.target.value)} className={inputClass}/></div>
            <div className="sm:col-span-2"><label className="mb-1.5 block text-xs text-slate-400">Article body *</label><textarea required rows={12} value={body} onChange={e => setBody(e.target.value)} className={`${inputClass} min-h-[220px]`} /></div>
            <div className="sm:col-span-2"><label className="mb-1.5 block text-xs text-slate-400">Cover image URL</label><input value={coverImage} onChange={e => setCoverImage(e.target.value)} className={inputClass} placeholder="https://..."/></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">Status</label><select value={postStatus} onChange={e => setPostStatus(e.target.value as ContentStatus)} className={inputClass}>{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">Publish date</label><input type="datetime-local" value={publishedAt} onChange={e => setPublishedAt(e.target.value)} className={inputClass}/></div>
            <div className="sm:col-span-2 flex items-center gap-3"><input id="blog-featured" type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-blue-500"/><label htmlFor="blog-featured" className="text-sm text-slate-300">Mark as featured article</label></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">SEO meta title</label><input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} className={inputClass}/></div>
            <div><label className="mb-1.5 block text-xs text-slate-400">SEO meta description</label><textarea rows={2} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} className={inputClass}/></div>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.06] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonClass}>Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">{saving ? <Loader2 size={15} className="animate-spin"/> : <Save size={15}/>} Save article</button>
          </div>
        </form>
      </div>}

      {selected && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={() => setSelected(null)}>
        <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#101a2a] p-5 shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="flex items-start justify-between"><div><p className="text-xs uppercase tracking-widest text-blue-400">Article preview</p><h2 className="mt-1 text-xl font-bold text-white">{selected.title}</h2></div><button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18}/></button></div>
          {selected.coverImage && <img src={selected.coverImage} alt="" className="mt-5 max-h-64 w-full rounded-xl object-cover"/>}
          <p className="mt-4 text-sm text-slate-400">{selected.excerpt}</p>
          <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-300">{selected.body}</div>
          <div className="mt-5 border-t border-white/[0.06] pt-4 text-xs text-slate-500">Status: {selected.status} · Created: {dateLabel(selected.createdAt)}</div>
          <div className="mt-4 flex justify-end"><button onClick={() => {setSelected(null); openEdit(selected);}} className={buttonClass}><Pencil size={14}/> Edit article</button></div>
        </div>
      </div>}
    </div>
  );
}
