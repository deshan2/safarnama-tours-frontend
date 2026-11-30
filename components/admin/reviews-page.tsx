"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, Trash2, X,
  Loader2, AlertCircle, ChevronLeft, ChevronRight, Star,
  CheckCircle2, XCircle, Eye, UserRound, Package, CalendarDays
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

interface Review {
  id: string;
  rating: number;
  title?: string | null;
  comment?: string | null;
  status: ReviewStatus;
  isVerified: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt?: string;
  user?: {
    firstName?: string;
    lastName?: string;
  } | null;
  package?: {
    id?: string;
    translations?: Array<{
      title?: string;
      locale?: string;
    }>;
  } | null;
}

interface ListResponse {
  items: Review[];
  meta?: { page: number; limit: number; total: number; pages: number };
}

const STATUSES: ReviewStatus[] = ["PENDING", "APPROVED", "REJECTED"];

const statusStyle: Record<ReviewStatus, string> = {
  PENDING: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  APPROVED: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  REJECTED: "border-rose-400/20 bg-rose-400/10 text-rose-300",
};

function getPackageName(review: Review) {
  const translations = review.package?.translations ?? [];
  return translations.find((t) => t.locale === "en")?.title
    ?? translations[0]?.title
    ?? "Unknown package";
}

function getReviewerName(review: Review) {
  const name = [review.user?.firstName, review.user?.lastName]
    .filter(Boolean)
    .join(" ");
  return name || "Unknown customer";
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [featured, setFeatured] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<Review | null>(null);

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50";
  const inputClass =
    "w-full rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await adminApiRequest<ListResponse>(
        `/admin/resources/reviews?${params.toString()}`
      );

      setItems(response.items ?? []);
      setMeta(response.meta ?? {
        page: 1, limit: 20, total: response.items?.length ?? 0, pages: 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredItems = items.filter((item) => {
    if (rating && item.rating !== Number(rating)) return false;
    if (featured === "true" && !item.isFeatured) return false;
    if (featured === "false" && item.isFeatured) return false;
    return true;
  });

  async function updateReview(id: string, payload: Partial<Review>, successMessage: string) {
    setActionId(id);
    setError("");
    setNotice("");
    try {
      await adminApiRequest(`/admin/resources/reviews/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setNotice(successMessage);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review update failed.");
    } finally {
      setActionId(null);
    }
  }

  async function removeReview(review: Review) {
    if (!window.confirm(`Archive review by ${getReviewerName(review)}?`)) return;
    setActionId(review.id);
    setError("");
    setNotice("");
    try {
      await adminApiRequest(`/admin/resources/reviews/${review.id}`, {
        method: "DELETE",
      });
      setNotice("Review archived successfully.");
      if (selected?.id === review.id) setSelected(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to archive review.");
    } finally {
      setActionId(null);
    }
  }

  async function exportData(format: "csv" | "xlsx") {
    setError("");
    try {
      const token = getAdminAccessToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const response = await fetch(
        `${baseUrl}/admin/resources/reviews/export.${format}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!response.ok) throw new Error(`Export failed (${response.status}).`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `reviews.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const totalPages = Math.max(1, meta.pages || 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-amber-400/15 bg-amber-400/10 p-3">
              <Star className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Reviews</h1>
              <p className="text-sm text-slate-400">Manage customer reviews and testimonials</p>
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
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Total reviews", value: meta.total, icon: Star, color: "text-blue-400" },
          { label: "Pending on this page", value: items.filter((r) => r.status === "PENDING").length, icon: AlertCircle, color: "text-amber-400" },
          { label: "Featured on this page", value: items.filter((r) => r.isFeatured).length, icon: CheckCircle2, color: "text-emerald-400" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/[0.07] bg-[#111c2b] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{stat.label}</p>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="mt-2 text-2xl font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111c2b] p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search title or comment..."
              className={`${inputClass} pl-9`}
            />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={rating} onChange={(e) => setRating(e.target.value)} className={inputClass}>
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} stars</option>)}
          </select>
          <select value={featured} onChange={(e) => setFeatured(e.target.value)} className={inputClass}>
            <option value="">All reviews</option>
            <option value="true">Featured only</option>
            <option value="false">Not featured</option>
          </select>
        </div>
      </div>

      {/* Feedback */}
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

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111c2b]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Tour package</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr><td colSpan={8} className="py-16 text-center text-slate-400">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  <p className="mt-2">Loading reviews...</p>
                </td></tr>
              ) : filteredItems.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center text-slate-500">
                  No reviews found.
                </td></tr>
              ) : filteredItems.map((review) => (
                <tr key={review.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10 text-xs font-semibold text-blue-300">
                        {getReviewerName(review).slice(0, 2).toUpperCase()}
                      </div>
                      <div className="font-medium text-slate-200">{getReviewerName(review)}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-300">{getPackageName(review)}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 text-amber-400" title={`${review.rating} out of 5`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? "fill-amber-400" : "text-slate-600"}`} />
                      ))}
                      <span className="ml-1 text-xs text-slate-400">{review.rating}/5</span>
                    </div>
                  </td>
                  <td className="max-w-[260px] px-4 py-4">
                    <button onClick={() => setSelected(review)} className="block text-left">
                      <p className="font-medium text-slate-200 hover:text-blue-300">{review.title || "Untitled review"}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{review.comment || "No comment"}</p>
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[review.status]}`}>
                      {review.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      disabled={actionId === review.id}
                      title={review.isFeatured ? "Remove featured" : "Mark featured"}
                      onClick={() => updateReview(review.id, { isFeatured: !review.isFeatured }, review.isFeatured ? "Removed from featured." : "Review featured.")}
                      className={`rounded-lg p-2 transition hover:bg-white/[0.06] disabled:opacity-40 ${review.isFeatured ? "text-blue-400" : "text-slate-600 hover:text-blue-300"}`}
                    >
                      <Star className={`h-4 w-4 ${review.isFeatured ? "fill-current" : ""}`} />
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-400">{formatDate(review.createdAt)}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setSelected(review)} title="View review" className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white">
                        <Eye className="h-4 w-4" />
                      </button>
                      {review.status !== "APPROVED" && (
                        <button disabled={actionId === review.id} onClick={() => updateReview(review.id, { status: "APPROVED" }, "Review approved.")} title="Approve" className="rounded-lg p-2 text-emerald-400 hover:bg-emerald-400/10 disabled:opacity-40">
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {review.status !== "REJECTED" && (
                        <button disabled={actionId === review.id} onClick={() => updateReview(review.id, { status: "REJECTED" }, "Review rejected.")} title="Reject" className="rounded-lg p-2 text-rose-400 hover:bg-rose-400/10 disabled:opacity-40">
                          <XCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button disabled={actionId === review.id} onClick={() => removeReview(review)} title="Archive" className="rounded-lg p-2 text-slate-500 hover:bg-rose-400/10 hover:text-rose-400 disabled:opacity-40">
                        {actionId === review.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-white/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {items.length} of {meta.total} reviews
          </p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage((p) => Math.max(1, p - 1))} className={buttonClass}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <span className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-300">{page} / {totalPages}</span>
            <button disabled={page >= totalPages || loading} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className={buttonClass}>
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Review details modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-xl rounded-2xl border border-white/[0.08] bg-[#111c2b] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Review details</h2>
                <p className="mt-1 text-sm text-slate-400">Full customer feedback</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <UserRound className="h-4 w-4 text-slate-500" /> {getReviewerName(selected)}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Package className="h-4 w-4 text-slate-500" /> {getPackageName(selected)}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <CalendarDays className="h-4 w-4 text-slate-500" /> {formatDate(selected.createdAt)}
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < selected.rating ? "fill-amber-400" : "text-slate-600"}`} />)}
                <span className="ml-1 text-xs text-slate-400">{selected.rating}/5</span>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <h3 className="font-medium text-white">{selected.title || "Untitled review"}</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{selected.comment || "No comment provided."}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={`rounded-full border px-2.5 py-1 ${statusStyle[selected.status]}`}>{selected.status}</span>
                {selected.isFeatured && <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-blue-300">Featured</span>}
                {selected.isVerified && <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-emerald-300">Verified</span>}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {selected.status !== "APPROVED" && (
                  <button disabled={actionId === selected.id} onClick={() => updateReview(selected.id, { status: "APPROVED" }, "Review approved.")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40">
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </button>
                )}
                {selected.status !== "REJECTED" && (
                  <button disabled={actionId === selected.id} onClick={() => updateReview(selected.id, { status: "REJECTED" }, "Review rejected.")} className="inline-flex items-center gap-2 rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-40">
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                )}
                <button disabled={actionId === selected.id} onClick={() => updateReview(selected.id, { isFeatured: !selected.isFeatured }, selected.isFeatured ? "Removed from featured." : "Review featured.")} className={buttonClass}>
                  <Star className={`h-4 w-4 ${selected.isFeatured ? "fill-current text-blue-400" : ""}`} />
                  {selected.isFeatured ? "Unfeature" : "Feature"}
                </button>
                <button disabled={actionId === selected.id} onClick={() => removeReview(selected)} className="inline-flex items-center gap-2 rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-40">
                  <Trash2 className="h-4 w-4" /> Archive
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
