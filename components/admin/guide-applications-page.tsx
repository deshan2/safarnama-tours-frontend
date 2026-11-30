"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, RefreshCw, Users, Clock, CheckCircle2, XCircle,
  Eye, X, ChevronLeft, ChevronRight, Loader2, AlertCircle,
  Mail, Phone, MapPin, Calendar, Award, Languages, FileText,
  Check, Ban
} from "lucide-react";
import { adminApiRequest } from "@/lib/admin-api";

type ApplicationStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";

interface GuideApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string | null;
  languages: unknown;
  experience: string | null;
  certifications: unknown;
  resumeUrl: string | null;
  status: ApplicationStatus;
  adminNotes: string | null;
  appliedAt: string;
  updatedAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
}

interface ApplicationsResponse {
  items: GuideApplication[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED",
];

const STATUS_STYLE: Record<ApplicationStatus, string> = {
  PENDING: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  UNDER_REVIEW: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  APPROVED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  REJECTED: "border-rose-500/20 bg-rose-500/10 text-rose-400",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function getLanguages(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function getCertificationText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function getInitials(name: string) {
  return name.split(" ").map(part => part[0] ?? "").join("").slice(0, 2).toUpperCase();
}

export default function GuideApplicationsPage() {
  const [items, setItems] = useState<GuideApplication[]>([]);
  const [meta, setMeta] = useState({
    page: 1, limit: 20, total: 0, totalPages: 0,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<GuideApplication | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const result = await adminApiRequest<ApplicationsResponse>(
        `/admin/guide-applications?${params.toString()}`
      );

      setItems(result.items ?? []);
      setMeta(result.meta ?? {
        page: 1, limit: 20, total: 0, totalPages: 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load guide applications.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const stats = useMemo(() => ({
    total: meta.total,
    pending: items.filter(item => item.status === "PENDING").length,
    approved: items.filter(item => item.status === "APPROVED").length,
    rejected: items.filter(item => item.status === "REJECTED").length,
  }), [items, meta.total]);

  async function reviewApplication(
    application: GuideApplication,
    action: "approve" | "reject",
  ) {
    if (application.status !== "PENDING") return;

    const confirmed = window.confirm(
      action === "approve"
        ? `Approve ${application.fullName}'s guide application?`
        : `Reject ${application.fullName}'s guide application?`
    );

    if (!confirmed) return;

    setSaving(true);
    setNotice("");

    try {
      await adminApiRequest(
        `/admin/guide-applications/${application.id}/${action}`,
        {
          method: action === "approve" ? "POST" : "PATCH",
          body: JSON.stringify({
            ...(adminNotes.trim() ? { adminNotes: adminNotes.trim() } : {}),
          }),
        }
      );

      setNotice(
        action === "approve"
          ? "Guide application approved successfully."
          : "Guide application rejected successfully."
      );

      setSelected(null);
      setAdminNotes("");
      await fetchApplications();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Application review failed.");
    } finally {
      setSaving(false);
    }
  }

  const cardClass = "rounded-2xl border border-white/[0.06] bg-[#111b2c] p-5";
  const inputClass = "rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="min-h-full space-y-6 bg-[#080e19] p-4 text-slate-200 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            Team Management
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Tour Guides
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review guide applications and manage applicant approvals.
          </p>
        </div>

        <button onClick={fetchApplications} disabled={loading} className={buttonClass}>
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Applications", value: stats.total, icon: Users, color: "blue" },
          { label: "Pending (current page)", value: stats.pending, icon: Clock, color: "amber" },
          { label: "Approved (current page)", value: stats.approved, icon: CheckCircle2, color: "emerald" },
          { label: "Rejected (current page)", value: stats.rejected, icon: XCircle, color: "rose" },
        ].map(stat => {
          const Icon = stat.icon;
          const iconColors: Record<string, string> = {
            blue: "bg-blue-500/10 text-blue-400",
            amber: "bg-amber-500/10 text-amber-400",
            emerald: "bg-emerald-500/10 text-emerald-400",
            rose: "bg-rose-500/10 text-rose-400",
          };

          return (
            <div key={stat.label} className={cardClass}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`rounded-xl p-3 ${iconColors[stat.color]}`}>
                  <Icon size={19} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm text-blue-300">
          <AlertCircle size={16} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")} className="ml-auto">
            <X size={15} />
          </button>
        </div>
      )}

      <div className={`${cardClass} flex flex-col gap-3 sm:flex-row`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone or city..."
            className={`${inputClass} w-full pl-9`}
          />
        </div>

        <select
          value={status}
          onChange={event => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={`${inputClass} min-w-[190px]`}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(option => (
            <option key={option} value={option}>
              {option.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {["Applicant", "Location", "Experience", "Languages", "Status", "Applied", "Actions"].map(header => (
                  <th key={header} className="px-4 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <Loader2 size={22} className="mx-auto mb-2 animate-spin" />
                    Loading guide applications...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-rose-400">
                    <AlertCircle size={22} className="mx-auto mb-2" />
                    {error}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <Users size={25} className="mx-auto mb-2 opacity-40" />
                    No guide applications found.
                  </td>
                </tr>
              ) : items.map(item => (
                <tr key={item.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xs font-bold text-blue-300">
                        {getInitials(item.fullName)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{item.fullName}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.email}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.phone}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-400">
                    {item.city || "—"}
                  </td>

                  <td className="max-w-[180px] px-4 py-4">
                    <p className="line-clamp-2 text-sm text-slate-300">
                      {item.experience || "Not provided"}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex max-w-[180px] flex-wrap gap-1">
                      {getLanguages(item.languages).slice(0, 3).map(language => (
                        <span key={language} className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
                          {language}
                        </span>
                      ))}
                      {getLanguages(item.languages).length === 0 && (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[item.status]}`}>
                      {item.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatDate(item.appliedAt)}
                  </td>

                  <td className="px-4 py-4">
                    <button
                      title="View application"
                      onClick={() => {
                        setSelected(item);
                        setAdminNotes(item.adminNotes || "");
                      }}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-400"
                    >
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {items.length ? (page - 1) * meta.limit + 1 : 0}
            –{(page - 1) * meta.limit + items.length} of {meta.total}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(current => current - 1)}
              className={buttonClass}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <span className="px-2 text-xs text-slate-400">
              {page} / {Math.max(meta.totalPages, 1)}
            </span>
            <button
              disabled={page >= meta.totalPages || loading}
              onClick={() => setPage(current => current + 1)}
              className={buttonClass}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => !saving && setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#101a2a] shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/[0.06] p-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">
                  Guide application
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {selected.fullName}
                </h2>
                <span className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[selected.status]}`}>
                  {selected.status.replaceAll("_", " ")}
                </span>
              </div>
              <button
                onClick={() => setSelected(null)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={14} /> Email
                  </div>
                  <p className="mt-2 break-all text-sm text-slate-200">{selected.email || "—"}</p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={14} /> Phone
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{selected.phone || "—"}</p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin size={14} /> City
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{selected.city || "—"}</p>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar size={14} /> Applied date
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{formatDate(selected.appliedAt)}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Award size={14} /> Experience
                </p>
                <div className="whitespace-pre-wrap rounded-xl border border-white/[0.05] bg-[#0b1423] p-4 text-sm leading-6 text-slate-300">
                  {selected.experience || "No experience details provided."}
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Languages size={14} /> Languages
                </p>
                <div className="flex flex-wrap gap-2">
                  {getLanguages(selected.languages).length ? (
                    getLanguages(selected.languages).map(language => (
                      <span key={language} className="rounded-lg border border-blue-500/15 bg-blue-500/5 px-3 py-2 text-xs text-blue-300">
                        {language}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">No languages listed.</span>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <FileText size={14} /> Certifications
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.05] bg-[#0b1423] p-4 text-xs leading-6 text-slate-300">
                  {getCertificationText(selected.certifications) || "No certifications provided."}
                </pre>
              </div>

              {selected.resumeUrl && (
                <a
                  href={selected.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${buttonClass} w-full sm:w-auto`}
                >
                  <FileText size={15} /> Open applicant resume
                </a>
              )}

              {selected.user && (
                <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                  <p className="text-xs text-slate-500">Linked account</p>
                  <p className="mt-1 text-sm text-slate-300">
                    {selected.user.firstName} {selected.user.lastName}
                  </p>
                  <p className="text-xs text-slate-500">{selected.user.email}</p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Admin notes
                </label>
                <textarea
                  value={adminNotes}
                  onChange={event => setAdminNotes(event.target.value)}
                  maxLength={2000}
                  rows={4}
                  disabled={selected.status !== "PENDING" || saving}
                  placeholder="Add review notes for this application..."
                  className={`${inputClass} w-full resize-y disabled:opacity-60`}
                />
                {selected.status !== "PENDING" && (
                  <p className="mt-2 text-xs text-slate-500">
                    This application has already been reviewed.
                  </p>
                )}
              </div>

              {selected.status === "PENDING" && (
                <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-4 sm:flex-row sm:justify-end">
                  <button
                    disabled={saving}
                    onClick={() => reviewApplication(selected, "reject")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Ban size={15} />}
                    Reject Application
                  </button>

                  <button
                    disabled={saving}
                    onClick={() => reviewApplication(selected, "approve")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                    Approve Guide
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
