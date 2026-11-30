"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, Plus, Pencil,
  Trash2, X, Save, Loader2, AlertCircle, ChevronLeft,
  ChevronRight, Languages, PanelsTopLeft, Image as ImageIcon
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Status = "DRAFT" | "PUBLISHED" | "ARCHIVED";
type Tab = "pages" | "translations" | "banners";

interface CMSPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: Status;
  metaTitle?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  translations?: PageTranslation[];
}

interface PageTranslation {
  id: string;
  pageId: string;
  locale: string;
  title: string;
  slug: string;
  content: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  position: string;
  status: Status;
  sortOrder: number;
  startsAt?: string | null;
  endsAt?: string | null;
}

interface ListResponse<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; pages: number };
}

const STATUSES: Status[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const LOCALES = ["en", "ur", "ar"];

function dateLabel(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function slugify(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PUBLISHED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    DRAFT: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    ARCHIVED: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  };
  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status] ?? styles.DRAFT}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

const inputClass = "w-full rounded-xl border border-white/10 bg-[#0b1424] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-blue-500 placeholder:text-slate-600";
const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.08]";

export default function PagesBannersPage() {
  const [tab, setTab] = useState<Tab>("pages");
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [selectedPage, setSelectedPage] = useState<CMSPage | null>(null);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState<"page" | "banner" | "translation" | null>(null);
  const [editingPage, setEditingPage] = useState<CMSPage | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [pageStatus, setPageStatus] = useState<Status>("DRAFT");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [publishedAt, setPublishedAt] = useState("");

  const [bannerTitle, setBannerTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [position, setPosition] = useState("");
  const [bannerStatus, setBannerStatus] = useState<Status>("DRAFT");
  const [sortOrder, setSortOrder] = useState("0");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const [translation, setTranslation] = useState<PageTranslation | null>(null);
  const [translationLocale, setTranslationLocale] = useState("en");
  const [translationTitle, setTranslationTitle] = useState("");
  const [translationSlug, setTranslationSlug] = useState("");
  const [translationContent, setTranslationContent] = useState("");
  const [translationMetaTitle, setTranslationMetaTitle] = useState("");
  const [translationMetaDescription, setTranslationMetaDescription] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        ...(search ? { search } : {}),
        ...(status ? { status } : {}),
      });

      if (tab === "pages") {
        const response = await adminApiRequest<ListResponse<CMSPage>>(
          `/admin/resources/pages?${params.toString()}`
        );
        setPages(response.items ?? []);
        setMeta(response.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
      } else if (tab === "banners") {
        const response = await adminApiRequest<ListResponse<Banner>>(
          `/admin/resources/banners?${params.toString()}`
        );
        setBanners(response.items ?? []);
        setMeta(response.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
      } else if (selectedPage) {
        const response = await adminApiRequest<ListResponse<PageTranslation>>(
          `/admin/resources/pageTranslations?page=1&limit=100&search=${encodeURIComponent(selectedPage.title)}`
        );
        setSelectedPage(current => current ? {
          ...current,
          translations: (response.items ?? []).filter(item => item.pageId === current.id),
        } : current);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, tab, selectedPage?.id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetPageForm(item?: CMSPage) {
    setEditingPage(item ?? null);
    setTitle(item?.title ?? "");
    setSlug(item?.slug ?? "");
    setContent(item?.content ?? "");
    setPageStatus(item?.status ?? "DRAFT");
    setMetaTitle(item?.metaTitle ?? "");
    setMetaDescription(item?.metaDescription ?? "");
    setPublishedAt(item?.publishedAt ? item.publishedAt.slice(0, 16) : "");
    setModal("page");
  }

  function resetBannerForm(item?: Banner) {
    setEditingBanner(item ?? null);
    setBannerTitle(item?.title ?? "");
    setSubtitle(item?.subtitle ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setMobileImageUrl(item?.mobileImageUrl ?? "");
    setLinkUrl(item?.linkUrl ?? "");
    setPosition(item?.position ?? "");
    setBannerStatus(item?.status ?? "DRAFT");
    setSortOrder(String(item?.sortOrder ?? 0));
    setStartsAt(item?.startsAt ? item.startsAt.slice(0, 16) : "");
    setEndsAt(item?.endsAt ? item.endsAt.slice(0, 16) : "");
    setModal("banner");
  }

  function resetTranslationForm(item?: PageTranslation) {
    if (!selectedPage) return;
    setTranslation(item ?? null);
    setTranslationLocale(item?.locale ?? "en");
    setTranslationTitle(item?.title ?? "");
    setTranslationSlug(item?.slug ?? "");
    setTranslationContent(item?.content ?? "");
    setTranslationMetaTitle(item?.metaTitle ?? "");
    setTranslationMetaDescription(item?.metaDescription ?? "");
    setModal("translation");
  }

  async function savePage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      title, slug, content, status: pageStatus,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
      publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
    };
    try {
      if (editingPage) {
        await adminApiRequest(`/admin/resources/pages/${editingPage.id}`, {
          method: "PATCH", body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/pages", {
          method: "POST", body: JSON.stringify(payload),
        });
      }
      setNotice(editingPage ? "Page updated successfully." : "Page created successfully.");
      setModal(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save page.");
    } finally {
      setSaving(false);
    }
  }

  async function saveBanner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      title: bannerTitle, subtitle: subtitle || null,
      imageUrl, mobileImageUrl: mobileImageUrl || null,
      linkUrl: linkUrl || null, position, status: bannerStatus,
      sortOrder: Number(sortOrder),
      startsAt: startsAt ? new Date(startsAt).toISOString() : null,
      endsAt: endsAt ? new Date(endsAt).toISOString() : null,
    };
    try {
      if (editingBanner) {
        await adminApiRequest(`/admin/resources/banners/${editingBanner.id}`, {
          method: "PATCH", body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/banners", {
          method: "POST", body: JSON.stringify(payload),
        });
      }
      setNotice(editingBanner ? "Banner updated successfully." : "Banner created successfully.");
      setModal(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save banner.");
    } finally {
      setSaving(false);
    }
  }

  async function saveTranslation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPage) return;
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      pageId: selectedPage.id,
      locale: translationLocale,
      title: translationTitle,
      slug: translationSlug,
      content: translationContent,
      metaTitle: translationMetaTitle || null,
      metaDescription: translationMetaDescription || null,
    };
    try {
      if (translation) {
        await adminApiRequest(`/admin/resources/pageTranslations/${translation.id}`, {
          method: "PATCH", body: JSON.stringify(payload),
        });
      } else {
        await adminApiRequest("/admin/resources/pageTranslations", {
          method: "POST", body: JSON.stringify(payload),
        });
      }
      setNotice("Translation saved successfully.");
      setModal(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save translation.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePage(item: CMSPage) {
    if (!window.confirm(`Move "${item.title}" to deleted records?`)) return;
    setError("");
    try {
      await adminApiRequest(`/admin/resources/pages/${item.id}`, { method: "DELETE" });
      setNotice("Page moved to deleted records.");
      if (selectedPage?.id === item.id) setSelectedPage(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete page.");
    }
  }

  async function exportData(format: "csv" | "xlsx") {
    const resource = tab === "pages" ? "pages" : tab === "banners" ? "banners" : "pageTranslations";
    try {
      const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();
      const response = await fetch(`${base}/admin/resources/${resource}/export.${format}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`Export failed (${response.status})`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${resource}.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const tabs = [
    { id: "pages" as Tab, label: "CMS Pages", icon: PanelsTopLeft },
    { id: "translations" as Tab, label: "Translations", icon: Languages },
    { id: "banners" as Tab, label: "Banners", icon: ImageIcon },
  ];

  return (
    <div className="min-h-full space-y-6 text-white">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Content management</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pages & Banners</h1>
          <p className="mt-1 text-sm text-slate-400">Manage website pages, localized content and promotional banners.</p>
        </div>
        <button onClick={() => void loadData()} className={secondaryButton}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {notice}<button onClick={() => setNotice("")}><X size={16} /></button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {tabs.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => {
              setTab(item.id); setPage(1); setSearch(""); setStatus(""); setSelectedPage(null);
            }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              tab === item.id ? "bg-blue-600 text-white" : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white"
            }`}>
              <Icon size={16} /> {item.label}
            </button>
          );
        })}
      </div>

      {tab === "translations" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#101a2b] p-4 sm:p-5">
            <label className={labelClass}>Select a CMS page</label>
            <select className={inputClass} value={selectedPage?.id ?? ""} onChange={event => {
              const found = pages.find(item => item.id === event.target.value);
              setSelectedPage(found ?? null);
            }}>
              <option value="">Choose a page...</option>
              {pages.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
            <p className="mt-2 text-xs text-slate-500">Choose a page to manage its English, Urdu and Arabic translations.</p>
          </div>
          {selectedPage && (
            <div className="rounded-2xl border border-white/10 bg-[#101a2b] p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{selectedPage.title}</h2>
                  <p className="text-xs text-slate-500">/{selectedPage.slug}</p>
                </div>
                <button onClick={() => resetTranslationForm()} className={buttonClass}>
                  <Plus size={16} /> Add translation
                </button>
              </div>
              <div className="space-y-3">
                {(selectedPage.translations ?? []).map(item => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3">
                    <div>
                      <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs font-bold uppercase text-blue-300">{item.locale}</span>
                      <p className="mt-2 text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-slate-500">/{item.slug}</p>
                    </div>
                    <button onClick={() => resetTranslationForm(item)} className={secondaryButton}>
                      <Pencil size={14} /> Edit
                    </button>
                  </div>
                ))}
                {!selectedPage.translations?.length && (
                  <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
                    No translations found for this page yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 sm:max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input className={`${inputClass} pl-9`} placeholder={`Search ${tab}...`} value={search}
                  onChange={event => { setSearch(event.target.value); setPage(1); }} />
              </div>
              <select className={`${inputClass} sm:w-44`} value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}>
                <option value="">All statuses</option>
                {STATUSES.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => void exportData("csv")} className={secondaryButton}><Download size={15} /> CSV</button>
              <button onClick={() => void exportData("xlsx")} className={secondaryButton}><FileSpreadsheet size={15} /> Excel</button>
              <button onClick={() => tab === "pages" ? resetPageForm() : resetBannerForm()} className={buttonClass}>
                <Plus size={16} /> Add {tab === "pages" ? "page" : "banner"}
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a2b]">
            {loading ? (
              <div className="flex items-center justify-center gap-3 p-14 text-sm text-slate-400">
                <Loader2 className="animate-spin" size={20} /> Loading records...
              </div>
            ) : tab === "pages" ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-4">Page</th><th className="px-5 py-4">Slug</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {pages.map(item => (
                      <tr key={item.id} className="transition hover:bg-white/[0.025]">
                        <td className="px-5 py-4"><p className="font-semibold text-white">{item.title}</p><p className="mt-1 max-w-xs truncate text-xs text-slate-500">{item.metaTitle || item.content}</p></td>
                        <td className="px-5 py-4 text-slate-400">/{item.slug}</td>
                        <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-4 text-slate-400">{dateLabel(item.createdAt)}</td>
                        <td className="px-5 py-4"><div className="flex justify-end gap-2">
                          <button onClick={() => { setSelectedPage(item); setTab("translations"); }} title="Translations" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-blue-300"><Languages size={16} /></button>
                          <button onClick={() => resetPageForm(item)} title="Edit" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><Pencil size={16} /></button>
                          <button onClick={() => void deletePage(item)} title="Delete" className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={16} /></button>
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!pages.length && <p className="p-12 text-center text-sm text-slate-500">No CMS pages found.</p>}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-4">Banner</th><th className="px-5 py-4">Position</th><th className="px-5 py-4">Schedule</th><th className="px-5 py-4">Order</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {banners.map(item => (
                      <tr key={item.id} className="transition hover:bg-white/[0.025]">
                        <td className="px-5 py-4"><div className="flex items-center gap-3">
                          {item.imageUrl ? <img src={item.imageUrl} alt="" className="h-11 w-16 rounded-lg border border-white/10 object-cover" /> : <div className="flex h-11 w-16 items-center justify-center rounded-lg bg-white/5"><ImageIcon size={17} /></div>}
                          <div><p className="font-semibold">{item.title}</p><p className="mt-1 max-w-[180px] truncate text-xs text-slate-500">{item.subtitle || item.linkUrl || "—"}</p></div>
                        </div></td>
                        <td className="px-5 py-4 text-slate-300">{item.position}</td>
                        <td className="px-5 py-4 text-xs text-slate-400">{dateLabel(item.startsAt)} – {dateLabel(item.endsAt)}</td>
                        <td className="px-5 py-4 text-slate-300">{item.sortOrder}</td>
                        <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-4 text-right"><button onClick={() => resetBannerForm(item)} className={secondaryButton}><Pencil size={14} /> Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!banners.length && <p className="p-12 text-center text-sm text-slate-500">No banners found.</p>}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>{meta.total} records · Page {meta.page} of {Math.max(meta.pages, 1)}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1 || loading} onClick={() => setPage(value => value - 1)} className={secondaryButton}><ChevronLeft size={15} /> Previous</button>
              <button disabled={page >= meta.pages || loading} onClick={() => setPage(value => value + 1)} className={secondaryButton}>Next <ChevronRight size={15} /></button>
            </div>
          </div>
        </>
      )}

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111c2e] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#111c2e] px-5 py-4">
              <h2 className="font-bold">{modal === "page" ? (editingPage ? "Edit CMS page" : "Create CMS page") : modal === "banner" ? (editingBanner ? "Edit banner" : "Create banner") : (translation ? "Edit translation" : "Add translation")}</h2>
              <button onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>

            {modal === "page" && (
              <form onSubmit={savePage} className="space-y-4 p-5">
                <div><label className={labelClass}>Page title *</label><input required className={inputClass} value={title} onChange={event => { setTitle(event.target.value); if (!editingPage) setSlug(slugify(event.target.value)); }} /></div>
                <div><label className={labelClass}>Slug *</label><input required className={inputClass} value={slug} onChange={event => setSlug(event.target.value)} /></div>
                <div><label className={labelClass}>Page content *</label><textarea required rows={8} className={inputClass} value={content} onChange={event => setContent(event.target.value)} /></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className={labelClass}>Status</label><select className={inputClass} value={pageStatus} onChange={event => setPageStatus(event.target.value as Status)}>{STATUSES.map(value => <option key={value}>{value}</option>)}</select></div>
                  <div><label className={labelClass}>Published at</label><input type="datetime-local" className={inputClass} value={publishedAt} onChange={event => setPublishedAt(event.target.value)} /></div>
                </div>
                <div><label className={labelClass}>SEO meta title</label><input className={inputClass} value={metaTitle} onChange={event => setMetaTitle(event.target.value)} /></div>
                <div><label className={labelClass}>SEO meta description</label><textarea rows={3} className={inputClass} value={metaDescription} onChange={event => setMetaDescription(event.target.value)} /></div>
                <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setModal(null)} className={secondaryButton}>Cancel</button><button disabled={saving} className={buttonClass}><Save size={15} /> {saving ? "Saving..." : "Save page"}</button></div>
              </form>
            )}

            {modal === "banner" && (
              <form onSubmit={saveBanner} className="space-y-4 p-5">
                <div><label className={labelClass}>Banner title *</label><input required className={inputClass} value={bannerTitle} onChange={event => setBannerTitle(event.target.value)} /></div>
                <div><label className={labelClass}>Subtitle</label><input className={inputClass} value={subtitle} onChange={event => setSubtitle(event.target.value)} /></div>
                <div><label className={labelClass}>Desktop image URL *</label><input required type="url" className={inputClass} value={imageUrl} onChange={event => setImageUrl(event.target.value)} placeholder="https://..." /></div>
                <div><label className={labelClass}>Mobile image URL</label><input type="url" className={inputClass} value={mobileImageUrl} onChange={event => setMobileImageUrl(event.target.value)} placeholder="https://..." /></div>
                <div><label className={labelClass}>Link URL</label><input type="url" className={inputClass} value={linkUrl} onChange={event => setLinkUrl(event.target.value)} placeholder="https://..." /></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className={labelClass}>Position *</label><input required className={inputClass} value={position} onChange={event => setPosition(event.target.value)} placeholder="e.g. HOME_HERO" /></div>
                  <div><label className={labelClass}>Sort order</label><input type="number" min="0" className={inputClass} value={sortOrder} onChange={event => setSortOrder(event.target.value)} /></div>
                  <div><label className={labelClass}>Status</label><select className={inputClass} value={bannerStatus} onChange={event => setBannerStatus(event.target.value as Status)}>{STATUSES.map(value => <option key={value}>{value}</option>)}</select></div>
                  <div><label className={labelClass}>Starts at</label><input type="datetime-local" className={inputClass} value={startsAt} onChange={event => setStartsAt(event.target.value)} /></div>
                  <div><label className={labelClass}>Ends at</label><input type="datetime-local" className={inputClass} value={endsAt} onChange={event => setEndsAt(event.target.value)} /></div>
                </div>
                <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setModal(null)} className={secondaryButton}>Cancel</button><button disabled={saving} className={buttonClass}><Save size={15} /> {saving ? "Saving..." : "Save banner"}</button></div>
              </form>
            )}

            {modal === "translation" && (
              <form onSubmit={saveTranslation} className="space-y-4 p-5">
                <div><label className={labelClass}>Language *</label><select disabled={!!translation} className={inputClass} value={translationLocale} onChange={event => setTranslationLocale(event.target.value)}>{LOCALES.map(value => <option key={value} value={value}>{value.toUpperCase()}</option>)}</select></div>
                <div><label className={labelClass}>Translated title *</label><input required className={inputClass} value={translationTitle} onChange={event => { setTranslationTitle(event.target.value); if (!translation) setTranslationSlug(slugify(event.target.value)); }} /></div>
                <div><label className={labelClass}>Translated slug *</label><input required className={inputClass} value={translationSlug} onChange={event => setTranslationSlug(event.target.value)} /></div>
                <div><label className={labelClass}>Translated content *</label><textarea required rows={8} className={inputClass} value={translationContent} onChange={event => setTranslationContent(event.target.value)} /></div>
                <div><label className={labelClass}>SEO meta title</label><input className={inputClass} value={translationMetaTitle} onChange={event => setTranslationMetaTitle(event.target.value)} /></div>
                <div><label className={labelClass}>SEO meta description</label><textarea rows={3} className={inputClass} value={translationMetaDescription} onChange={event => setTranslationMetaDescription(event.target.value)} /></div>
                <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setModal(null)} className={secondaryButton}>Cancel</button><button disabled={saving} className={buttonClass}><Save size={15} /> {saving ? "Saving..." : "Save translation"}</button></div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
