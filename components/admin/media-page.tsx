"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon, FileText, Upload, Search, RefreshCw,
  FolderOpen, Copy, Trash2, Crop, X, Check, File, FileImage,
  AlertCircle, Loader2, Pencil, Filter
} from "lucide-react";
import {
  adminApiRequest,
  getAdminAccessToken
} from "@/lib/admin-api";

type Locale = "en" | "ur" | "ar";

type MediaAsset = {
  id: string;
  fileName: string;
  originalName: string | null;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  folder: string | null;
  altText: string | null;
  createdAt: string;
};

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
const API_ORIGIN = new URL(API).origin;

const copy: Record<Locale, Record<string, string>> = {
  en: {
    title: "Media Library",
    subtitle: "Upload, organize, crop and reuse your media files.",
    upload: "Upload files", search: "Search files...",
    all: "All files", images: "Images", documents: "Documents",
    folder: "All folders", empty: "No media files found.",
    loading: "Loading media library...", refresh: "Refresh",
    name: "File name", type: "Type", size: "Size", date: "Uploaded",
    actions: "Actions", edit: "Edit details", crop: "Crop image",
    delete: "Delete", copy: "Copy URL", alt: "Alt text",
    folderName: "Folder", save: "Save changes", cancel: "Cancel",
    uploadHint: "JPEG, PNG, WebP, GIF, PDF, DOC or DOCX. Maximum 15 MB per file.",
    uploading: "Uploading...", uploadSuccess: "Upload completed.",
    saveSuccess: "Media details updated.", deleteConfirm: "Delete this media item?",
    deleteSuccess: "Media item deleted.", copied: "URL copied.",
    cropTitle: "Crop image", left: "Left", top: "Top",
    width: "Width", height: "Height", applyCrop: "Apply crop",
    noPermission: "You do not have permission to view the media library.",
    error: "Something went wrong.", retry: "Try again",
    results: "files", selected: "Selected file", close: "Close",
    filter: "File type", noFolder: "Uncategorized",
  },
  ur: {
    title: "میڈیا لائبریری",
    subtitle: "اپنی میڈیا فائلیں اپ لوڈ، منظم اور دوبارہ استعمال کریں۔",
    upload: "فائلیں اپ لوڈ کریں", search: "فائلیں تلاش کریں...",
    all: "تمام فائلیں", images: "تصاویر", documents: "دستاویزات",
    folder: "تمام فولڈرز", empty: "کوئی میڈیا فائل نہیں ملی۔",
    loading: "میڈیا لائبریری لوڈ ہو رہی ہے...", refresh: "تازہ کریں",
    name: "فائل کا نام", type: "قسم", size: "سائز", date: "اپ لوڈ کی تاریخ",
    actions: "اعمال", edit: "تفصیلات تبدیل کریں", crop: "تصویر کراپ کریں",
    delete: "حذف کریں", copy: "URL کاپی کریں", alt: "متبادل متن",
    folderName: "فولڈر", save: "محفوظ کریں", cancel: "منسوخ کریں",
    uploadHint: "JPEG، PNG، WebP، GIF، PDF، DOC یا DOCX۔ زیادہ سے زیادہ 15 MB۔",
    uploading: "اپ لوڈ ہو رہا ہے...", uploadSuccess: "اپ لوڈ مکمل ہو گیا۔",
    saveSuccess: "تفصیلات محفوظ ہو گئیں۔", deleteConfirm: "یہ فائل حذف کریں؟",
    deleteSuccess: "فائل حذف ہو گئی۔", copied: "URL کاپی ہو گیا۔",
    cropTitle: "تصویر کراپ کریں", left: "بائیں", top: "اوپر",
    width: "چوڑائی", height: "اونچائی", applyCrop: "کراپ لاگو کریں",
    noPermission: "آپ کو میڈیا لائبریری دیکھنے کی اجازت نہیں ہے۔",
    error: "ایک مسئلہ پیش آیا۔", retry: "دوبارہ کوشش کریں",
    results: "فائلیں", selected: "منتخب فائل", close: "بند کریں",
    filter: "فائل کی قسم", noFolder: "بغیر فولڈر",
  },
  ar: {
    title: "مكتبة الوسائط",
    subtitle: "ارفع ملفات الوسائط ونظمها واقتص الصور وأعد استخدامها.",
    upload: "رفع الملفات", search: "ابحث عن الملفات...",
    all: "كل الملفات", images: "الصور", documents: "المستندات",
    folder: "كل المجلدات", empty: "لم يتم العثور على ملفات.",
    loading: "جارٍ تحميل مكتبة الوسائط...", refresh: "تحديث",
    name: "اسم الملف", type: "النوع", size: "الحجم", date: "تاريخ الرفع",
    actions: "الإجراءات", edit: "تعديل التفاصيل", crop: "اقتصاص الصورة",
    delete: "حذف", copy: "نسخ الرابط", alt: "النص البديل",
    folderName: "المجلد", save: "حفظ التغييرات", cancel: "إلغاء",
    uploadHint: "JPEG أو PNG أو WebP أو GIF أو PDF أو DOC أو DOCX. الحد الأقصى 15 MB.",
    uploading: "جارٍ الرفع...", uploadSuccess: "اكتمل الرفع.",
    saveSuccess: "تم تحديث التفاصيل.", deleteConfirm: "هل تريد حذف هذا الملف؟",
    deleteSuccess: "تم حذف الملف.", copied: "تم نسخ الرابط.",
    cropTitle: "اقتصاص الصورة", left: "يسار", top: "أعلى",
    width: "العرض", height: "الارتفاع", applyCrop: "تطبيق الاقتصاص",
    noPermission: "ليس لديك إذن لعرض مكتبة الوسائط.",
    error: "حدث خطأ.", retry: "حاول مرة أخرى",
    results: "ملفات", selected: "الملف المحدد", close: "إغلاق",
    filter: "نوع الملف", noFolder: "غير مصنف",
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

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

async function uploadOne(file: File): Promise<MediaAsset> {
  const form = new FormData();
  form.append("file", file);

  const send = () => fetch(`${API}/admin/media/upload`, {
    method: "POST",
    headers: getAdminAccessToken()
      ? { Authorization: `Bearer ${getAdminAccessToken()}` }
      : {},
    body: form,
  });

  let response = await send();

  if (response.status === 401) {
    await adminApiRequest("/admin/media");
    response = await send();
  }

  if (!response.ok) {
    let message = `Upload failed (${response.status})`;
    try {
      const body = await response.json();
      message = Array.isArray(body.message)
        ? body.message.join(", ")
        : body.message || body.error || message;
    } catch {}
    throw new Error(message);
  }

  const body = await response.json();
  return body?.data ?? body;
}

export default function MediaPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const [localeReady, setLocaleReady] = useState(false);
  const [permissions] = useState<string[]>(() => readPermissions());
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [folderFilter, setFolderFilter] = useState("all");
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [editing, setEditing] = useState(false);
  const [altText, setAltText] = useState("");
  const [folder, setFolder] = useState("");
  const [saving, setSaving] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropValues, setCropValues] = useState({
    left: 0, top: 0, width: 1, height: 1,
  });
  const [cropNatural, setCropNatural] = useState({
    width: 1, height: 1,
  });
  const [cropping, setCropping] = useState(false);

  const t = copy[locale];
  const rtl = locale !== "en";
  const canView = canAccess(permissions, "media_library.view");
  const canCreate = canAccess(permissions, "media_library.create");
  const canUpdate = canAccess(permissions, "media_library.update");
  const canDelete = canAccess(permissions, "media_library.delete");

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

  const loadMedia = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await adminApiRequest<MediaAsset[]>("/admin/media");
      setItems(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [canView]);

  useEffect(() => {
    if (localeReady) void loadMedia();
  }, [localeReady, loadMedia]);

  const folders = useMemo(
    () => [...new Set(items.map(item => item.folder).filter((value): value is string => Boolean(value)))].sort(),
    [items],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return items.filter(item => {
      const isImage = item.mimeType.startsWith("image/");
      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "images" && isImage) ||
        (typeFilter === "documents" && !isImage);
      const matchesFolder = folderFilter === "all" || (item.folder ?? "") === folderFilter;
      const matchesSearch = !term ||
        [item.originalName, item.fileName, item.altText, item.folder]
          .some(value => value?.toLowerCase().includes(term));

      return matchesType && matchesFolder && matchesSearch;
    });
  }, [items, search, typeFilter, folderFilter]);

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;

    setUploading(true);
    setError("");
    setNotice("");

    try {
      for (const file of Array.from(files)) {
        if (file.size > 15 * 1024 * 1024) {
          throw new Error(`${file.name}: Maximum file size is 15 MB.`);
        }
        await uploadOne(file);
      }

      setNotice(t.uploadSuccess);
      await loadMedia();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  function startEdit(item: MediaAsset) {
    setSelected(item);
    setAltText(item.altText ?? "");
    setFolder(item.folder ?? "");
    setEditing(true);
  }

  async function saveDetails() {
    if (!selected) return;

    setSaving(true);
    setError("");

    try {
      const updated = await adminApiRequest<MediaAsset>(`/admin/media/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ altText, folder }),
      });

      setItems(current => current.map(item => item.id === updated.id ? updated : item));
      setSelected(updated);
      setEditing(false);
      setNotice(t.saveSuccess);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(item: MediaAsset) {
    if (!window.confirm(t.deleteConfirm)) return;

    setError("");
    try {
      await adminApiRequest(`/admin/media/${item.id}`, { method: "DELETE" });
      setItems(current => current.filter(entry => entry.id !== item.id));
      if (selected?.id === item.id) setSelected(null);
      setNotice(t.deleteSuccess);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function copyUrl(item: MediaAsset) {
    try {
      await navigator.clipboard.writeText(`${API_ORIGIN}${item.fileUrl}`);
      setNotice(t.copied);
    } catch {
      setError("Unable to copy URL.");
    }
  }

  function openCrop(item: MediaAsset) {
    setSelected(item);
    setCropOpen(true);
    setCropValues({ left: 0, top: 0, width: 1, height: 1 });
    setCropNatural({ width: 1, height: 1 });
  }

  async function applyCrop() {
    if (!selected) return;

    const { left, top, width, height } = cropValues;
    if (
      !Number.isInteger(left) || !Number.isInteger(top) ||
      !Number.isInteger(width) || !Number.isInteger(height) ||
      left < 0 || top < 0 || width < 1 || height < 1 ||
      left + width > cropNatural.width ||
      top + height > cropNatural.height
    ) {
      setError("Enter a valid crop rectangle within the image dimensions.");
      return;
    }

    setCropping(true);
    setError("");

    try {
      const updated = await adminApiRequest<MediaAsset>(`/admin/media/${selected.id}/crop`, {
        method: "POST",
        body: JSON.stringify({ left, top, width, height }),
      });

      setItems(current => current.map(item => item.id === updated.id ? updated : item));
      setSelected(updated);
      setCropOpen(false);
      setNotice("Image cropped successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCropping(false);
    }
  }

  if (!canView) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#101827] p-8 text-center text-slate-300">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-amber-400" />
        {t.noPermission}
      </div>
    );
  }

  return (
    <main className="space-y-6 text-slate-100" dir={rtl ? "rtl" : "ltr"}>
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-blue-400">
            <ImageIcon size={18} />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Content / Assets</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void loadMedia()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {t.refresh}
          </button>

          {canCreate && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500">
              {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploading ? t.uploading : t.upload}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                disabled={uploading}
                onChange={event => {
                  void handleUpload(event.target.files);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          )}
        </div>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#101827] p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <FolderOpen size={17} className="text-blue-400" />
            {filtered.length} {t.results}
          </div>
          <p className="text-xs text-slate-500">{t.uploadHint}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_190px_190px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={t.search}
              className="w-full rounded-xl border border-white/10 bg-[#0a1220] py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500/60"
            />
          </div>

          <select
            value={typeFilter}
            onChange={event => setTypeFilter(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a1220] px-3 py-3 text-sm outline-none focus:border-blue-500/60"
          >
            <option value="all">{t.all}</option>
            <option value="images">{t.images}</option>
            <option value="documents">{t.documents}</option>
          </select>

          <select
            value={folderFilter}
            onChange={event => setFolderFilter(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a1220] px-3 py-3 text-sm outline-none focus:border-blue-500/60"
          >
            <option value="all">{t.folder}</option>
            {folders.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <Check size={18} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-56 items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#101827] text-sm text-slate-400">
          <Loader2 className="animate-spin" size={20} />
          {t.loading}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#101827] text-center">
          <FolderOpen size={34} className="mb-3 text-slate-600" />
          <p className="text-sm text-slate-400">{t.empty}</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map(item => {
            const isImage = item.mimeType.startsWith("image/");
            const imageUrl = `${API_ORIGIN}${item.fileUrl}`;

            return (
              <article key={item.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101827] transition hover:border-blue-500/30">
                <button
                  onClick={() => setSelected(item)}
                  className="block w-full text-left"
                  aria-label={`${t.selected}: ${item.originalName ?? item.fileName}`}
                >
                  <div className="flex h-48 items-center justify-center overflow-hidden bg-[#0a1220]">
                    {isImage ? (
                      <img
                        src={imageUrl}
                        alt={item.altText ?? item.originalName ?? ""}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        {item.mimeType === "application/pdf"
                          ? <FileText size={48} />
                          : <File size={48} />}
                        <span className="text-xs font-semibold uppercase">{item.mimeType.split("/")[1]}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="truncate text-sm font-semibold text-slate-200">
                      {item.originalName ?? item.fileName}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{formatSize(item.fileSize)}</span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FolderOpen size={13} />
                      <span className="truncate">{item.folder || t.noFolder}</span>
                    </div>
                  </div>
                </button>

                <div className="flex flex-wrap gap-1 border-t border-white/[0.06] p-3">
                  <button onClick={() => void copyUrl(item)} title={t.copy} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                    <Copy size={15} />
                  </button>
                  {canUpdate && (
                    <>
                      <button onClick={() => startEdit(item)} title={t.edit} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                        <Pencil size={15} />
                      </button>
                      {isImage && (
                        <button onClick={() => openCrop(item)} title={t.crop} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                          <Crop size={15} />
                        </button>
                      )}
                    </>
                  )}
                  {canDelete && (
                    <button onClick={() => void deleteItem(item)} title={t.delete} className="ml-auto rounded-lg p-2 text-rose-400 hover:bg-rose-500/10">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selected && !editing && !cropOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#101827] p-5 shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">{t.selected}</h2>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            {selected.mimeType.startsWith("image/") ? (
              <img src={`${API_ORIGIN}${selected.fileUrl}`} alt={selected.altText ?? ""} className="max-h-80 w-full rounded-xl bg-[#0a1220] object-contain" />
            ) : (
              <div className="flex h-48 items-center justify-center rounded-xl bg-[#0a1220] text-slate-400"><FileText size={48} /></div>
            )}
            <div className="mt-4 space-y-2 text-sm">
              <p className="break-all text-slate-200">{selected.originalName ?? selected.fileName}</p>
              <p className="text-slate-500">{selected.mimeType} · {formatSize(selected.fileSize)}</p>
              <p className="break-all text-xs text-blue-300">{selected.fileUrl}</p>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button onClick={() => void copyUrl(selected)} className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">{t.copy}</button>
              {canUpdate && <button onClick={() => startEdit(selected)} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500">{t.edit}</button>}
            </div>
          </div>
        </div>
      )}

      {editing && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setEditing(false)}>
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-white/10 bg-[#101827] p-5 shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t.edit}</h2>
              <button onClick={() => setEditing(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            <label className="block space-y-2 text-sm text-slate-300">
              {t.alt}
              <input value={altText} onChange={event => setAltText(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0a1220] px-3 py-3 outline-none focus:border-blue-500/60" />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              {t.folderName}
              <input value={folder} onChange={event => setFolder(event.target.value)} placeholder="e.g. destinations" className="w-full rounded-xl border border-white/10 bg-[#0a1220] px-3 py-3 outline-none focus:border-blue-500/60" />
            </label>
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm">{t.cancel}</button>
              <button onClick={() => void saveDetails()} disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">{saving ? "Saving..." : t.save}</button>
            </div>
          </div>
        </div>
      )}

      {cropOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setCropOpen(false)}>
          <div className="w-full max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-[#101827] p-5 shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t.cropTitle}</h2>
              <button onClick={() => setCropOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            <img
              src={`${API_ORIGIN}${selected.fileUrl}`}
              alt={selected.altText ?? ""}
              className="max-h-72 w-full rounded-xl bg-[#0a1220] object-contain"
              onLoad={event => {
                const image = event.currentTarget;
                setCropNatural({ width: image.naturalWidth, height: image.naturalHeight });
                setCropValues({
                  left: 0, top: 0,
                  width: image.naturalWidth, height: image.naturalHeight,
                });
              }}
            />
            <p className="text-xs text-slate-500">
              Image dimensions: {cropNatural.width} × {cropNatural.height}px. Enter the crop rectangle in original image pixels.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {([
                ["left", t.left], ["top", t.top],
                ["width", t.width], ["height", t.height],
              ] as const).map(([key, label]) => (
                <label key={key} className="space-y-1 text-xs text-slate-400">
                  {label}
                  <input
                    type="number"
                    min={key === "width" || key === "height" ? 1 : 0}
                    value={cropValues[key]}
                    onChange={event => setCropValues(current => ({
                      ...current, [key]: Number(event.target.value),
                    }))}
                    className="w-full rounded-lg border border-white/10 bg-[#0a1220] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/60"
                  />
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCropOpen(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm">{t.cancel}</button>
              <button onClick={() => void applyCrop()} disabled={cropping} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">
                {cropping ? "Cropping..." : t.applyCrop}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}