"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, MessageSquare,
  Mail, Phone, Calendar, User, Eye, Trash2, X, Filter,
  ChevronLeft, ChevronRight, Loader2, AlertCircle, Clock,
  CheckCircle2, TrendingUp, Users, Send
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type EnquiryStatus =
  | "NEW" | "CONTACTED" | "FOLLOW_UP"
  | "CONVERTED" | "CLOSED" | "LOST";

type EnquiryType =
  | "CONTACT" | "TRIP_PLANNER" | "QUICK_ENQUIRY" | "GENERAL";

interface Enquiry {
  id: string;
  type: EnquiryType;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string | null;
  message: string;
  source: string | null;
  status: EnquiryStatus;
  assignedToId?: string | null;
  assignee?: { id: string; firstName: string; lastName: string } | null;
  createdAt: string;
}

interface EnquiryResponse {
  items: Enquiry[];
  meta: { page: number; limit: number; total: number; pages: number };
}

const STATUS_OPTIONS: EnquiryStatus[] = [
  "NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "CLOSED", "LOST"
];

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  NEW: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  CONTACTED: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  FOLLOW_UP: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  CONVERTED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  CLOSED: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  LOST: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

const TYPE_LABEL: Record<EnquiryType, string> = {
  CONTACT: "Contact",
  TRIP_PLANNER: "Trip Planner",
  QUICK_ENQUIRY: "Quick Enquiry",
  GENERAL: "General",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function initials(name: string) {
  return name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
}

export default function EnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const result = await adminApiRequest<EnquiryResponse>(
        `/admin/resources/enquiries?${params.toString()}`
      );
      setItems(result.items ?? []);
      setMeta(result.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const stats = useMemo(() => ({
    total: meta.total,
    new: items.filter(i => i.status === "NEW").length,
    followUp: items.filter(i => i.status === "FOLLOW_UP").length,
    converted: items.filter(i => i.status === "CONVERTED").length,
  }), [items, meta.total]);

  async function updateStatus(id: string, nextStatus: EnquiryStatus) {
    setSaving(true);
    setNotice("");
    try {
      await adminApiRequest(`/admin/resources/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setNotice("Enquiry status updated successfully.");
      if (selected?.id === id) setSelected({ ...selected, status: nextStatus });
      await fetchEnquiries();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Status update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEnquiry(item: Enquiry) {
    if (!window.confirm(`Delete enquiry from ${item.name}?`)) return;
    setDeleting(item.id);
    setNotice("");
    try {
      await adminApiRequest(`/admin/resources/enquiries/${item.id}`, {
        method: "DELETE",
      });
      setSelected(null);
      setNotice("Enquiry deleted successfully.");
      await fetchEnquiries();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(null);
    }
  }

  async function exportFile(format: "csv" | "xlsx") {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      const token = getAdminAccessToken();
      const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const response = await fetch(
        `${base}/admin/resources/enquiries/export.${format}?${params.toString()}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!response.ok) throw new Error(`Export failed (${response.status})`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `safarnama-enquiries.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const cardClass = "rounded-2xl border border-white/[0.06] bg-[#111b2c] p-5";
  const inputClass = "rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50";

  return (
    <div className="min-h-full space-y-6 bg-[#080e19] p-4 text-slate-200 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Customer Relations</p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Enquiries & Leads</h1>
          <p className="mt-1 text-sm text-slate-500">Manage enquiries, follow up leads and track conversions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportFile("csv")} className={buttonClass}>
            <Download size={15} /> CSV
          </button>
          <button onClick={() => exportFile("xlsx")} className={buttonClass}>
            <FileSpreadsheet size={15} /> Excel
          </button>
          <button onClick={fetchEnquiries} disabled={loading} className={buttonClass}>
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Enquiries", value: stats.total, icon: MessageSquare, color: "blue" },
          { label: "New (current page)", value: stats.new, icon: Users, color: "cyan" },
          { label: "Follow Ups (current page)", value: stats.followUp, icon: Clock, color: "amber" },
          { label: "Converted (current page)", value: stats.converted, icon: TrendingUp, color: "emerald" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`${cardClass} relative overflow-hidden`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`rounded-xl bg-${stat.color}-500/10 p-3 text-${stat.color}-400`}>
                  <Icon size={19} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notice */}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm text-blue-300">
          <AlertCircle size={16} /> {notice}
          <button onClick={() => setNotice("")} className="ml-auto"><X size={15} /></button>
        </div>
      )}

      {/* Filters */}
      <div className={`${cardClass} flex flex-col gap-3 sm:flex-row`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name, email, phone or subject..."
            className={`${inputClass} w-full pl-9`}
          />
        </div>
        <div className="relative min-w-[190px]">
          <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className={`${inputClass} w-full appearance-none pl-9`}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {["Contact", "Enquiry", "Type / Source", "Assigned", "Status", "Date", "Actions"].map(h => (
                  <th key={h} className="px-4 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-500">
                  <Loader2 size={22} className="mx-auto mb-2 animate-spin" />Loading enquiries...
                </td></tr>
              ) : error ? (
                <tr><td colSpan={7} className="py-16 text-center text-rose-400">
                  <AlertCircle size={22} className="mx-auto mb-2" />{error}
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-500">
                  <MessageSquare size={25} className="mx-auto mb-2 opacity-40" />No enquiries found.
                </td></tr>
              ) : items.map(item => (
                <tr key={item.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xs font-bold text-blue-300">{initials(item.name)}</div>
                      <div>
                        <p className="font-medium text-white">{item.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.email || "No email"}</p>
                        {item.phone && <p className="mt-0.5 text-xs text-slate-500">{item.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[230px] px-4 py-4">
                    <p className="truncate text-sm text-slate-200">{item.subject || "No subject"}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.message}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-xs text-slate-300">{TYPE_LABEL[item.type] || item.type}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.source || "Unknown source"}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-400">
                    {item.assignee ? `${item.assignee.firstName} ${item.assignee.lastName}` : "Unassigned"}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[item.status]}`}>
                      {item.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-500">{formatDate(item.createdAt)}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      <button title="View details" onClick={() => setSelected(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-400"><Eye size={15} /></button>
                      <button title="Delete enquiry" disabled={deleting === item.id} onClick={() => deleteEnquiry(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-40"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {items.length ? ((page - 1) * meta.limit + 1) : 0}–{(page - 1) * meta.limit + items.length} of {meta.total}
          </p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)} className={buttonClass}><ChevronLeft size={15} /> Previous</button>
            <span className="px-2 text-xs text-slate-400">{page} / {Math.max(meta.pages, 1)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage(p => p + 1)} className={buttonClass}>Next <ChevronRight size={15} /></button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6" onClick={() => setSelected(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#101a2a] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-white/[0.06] p-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">Enquiry details</p>
                <h2 className="mt-1 text-xl font-bold text-white">{selected.name}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18} /></button>
            </div>
            <div className="space-y-5 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="mt-1 break-all text-sm text-slate-200">{selected.email || "—"}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="mt-1 text-sm text-slate-200">{selected.phone || "—"}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-500">Type</p>
                  <p className="mt-1 text-sm text-slate-200">{TYPE_LABEL[selected.type] || selected.type}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-500">Source</p>
                  <p className="mt-1 text-sm text-slate-200">{selected.source || "—"}</p>
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</p>
                <p className="text-sm text-white">{selected.subject || "No subject"}</p>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Message</p>
                <div className="whitespace-pre-wrap rounded-xl border border-white/[0.05] bg-[#0b1423] p-4 text-sm leading-6 text-slate-300">{selected.message}</div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Status management</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s}
                      disabled={saving || selected.status === s}
                      onClick={() => updateStatus(selected.id, s)}
                      className={`rounded-full border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ${selected.status === s ? STATUS_STYLE[s] : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:bg-white/[0.06]"}`}
                    >
                      {s.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <p className="text-xs text-slate-500">Received {formatDate(selected.createdAt)}</p>
                <div className="flex gap-2">
                  {selected.email && <a href={`mailto:${selected.email}`} className={buttonClass}><Mail size={14} /> Email</a>}
                  {selected.phone && <a href={`tel:${selected.phone}`} className={buttonClass}><Phone size={14} /> Call</a>}
                  <button disabled={deleting === selected.id} onClick={() => deleteEnquiry(selected)} className={`${buttonClass} border-rose-500/20 text-rose-400 hover:bg-rose-500/10`}><Trash2 size={14} /> Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
