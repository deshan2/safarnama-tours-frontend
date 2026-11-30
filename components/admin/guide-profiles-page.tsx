"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, RefreshCw, Download, FileSpreadsheet, Users, UserCheck,
  UserX, Eye, X, ChevronLeft, ChevronRight, Loader2, AlertCircle,
  Mail, Phone, MapPin, Calendar, Award, Languages, Save, Plus,
  Star, Briefcase, Plane
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

interface GuideLanguage {
  id: string;
  language: string;
  proficiency?: string | null;
}

interface GuideDepartureAssignment {
  id: string;
  departureId: string;
  assignedAt: string;
  notes?: string | null;
}

interface GuideProfile {
  id: string;
  userId: string;
  bio: string | null;
  experienceYears: number;
  certifications: unknown;
  rating: number | string | null;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  languages?: GuideLanguage[];
  departures?: GuideDepartureAssignment[];
}

interface GuidesResponse {
  items: GuideProfile[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

const PROFICIENCY_OPTIONS = ["BASIC", "INTERMEDIATE", "ADVANCED", "FLUENT", "NATIVE"];

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en", {
        day: "2-digit", month: "short", year: "numeric",
      });
}

function certificationText(value: unknown) {
  if (value == null) return "";
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

function parseCertifications(value: string): unknown {
  if (!value.trim()) return null;
  try {
    return JSON.parse(value);
  } catch {
    return value.trim();
  }
}

export default function GuideProfilesPage() {
  const [items, setItems] = useState<GuideProfile[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<GuideProfile | null>(null);
  const [saving, setSaving] = useState(false);

  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState("0");
  const [rating, setRating] = useState("");
  const [certifications, setCertifications] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [newLanguage, setNewLanguage] = useState("");
  const [newProficiency, setNewProficiency] = useState("INTERMEDIATE");
  const [addingLanguage, setAddingLanguage] = useState(false);

  const fetchGuides = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (search.trim()) params.set("search", search.trim());

      const result = await adminApiRequest<GuidesResponse>(
        `/admin/resources/guides?${params.toString()}`
      );

      setItems(result.items ?? []);
      setMeta(result.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load guide profiles.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchGuides();
  }, [fetchGuides]);

  const stats = useMemo(() => ({
    total: meta.total,
    available: items.filter(item => item.isAvailable).length,
    unavailable: items.filter(item => !item.isAvailable).length,
    assignments: items.reduce((sum, item) => sum + (item.departures?.length ?? 0), 0),
  }), [items, meta.total]);

  function openProfile(guide: GuideProfile) {
    setSelected(guide);
    setBio(guide.bio ?? "");
    setExperienceYears(String(guide.experienceYears ?? 0));
    setRating(guide.rating == null ? "" : String(guide.rating));
    setCertifications(certificationText(guide.certifications));
    setIsAvailable(guide.isAvailable);
    setNewLanguage("");
    setNewProficiency("INTERMEDIATE");
  }

  async function saveProfile() {
    if (!selected) return;

    const years = Number(experienceYears);
    const ratingValue = rating.trim() ? Number(rating) : null;

    if (!Number.isInteger(years) || years < 0) {
      setNotice("Experience years must be a non-negative whole number.");
      return;
    }

    if (ratingValue !== null && (!Number.isFinite(ratingValue) || ratingValue < 0 || ratingValue > 5)) {
      setNotice("Rating must be between 0 and 5.");
      return;
    }

    setSaving(true);
    setNotice("");

    try {
      await adminApiRequest(`/admin/resources/guides/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          bio: bio.trim() || null,
          experienceYears: years,
          rating: ratingValue,
          certifications: parseCertifications(certifications),
          isAvailable,
        }),
      });

      setNotice("Guide profile updated successfully.");
      setSelected(null);
      await fetchGuides();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to update guide profile.");
    } finally {
      setSaving(false);
    }
  }

  async function addLanguage() {
    if (!selected || !newLanguage.trim()) return;

    const exists = selected.languages?.some(
      item => item.language.toLowerCase() === newLanguage.trim().toLowerCase()
    );

    if (exists) {
      setNotice("This language is already listed for this guide.");
      return;
    }

    setAddingLanguage(true);
    setNotice("");

    try {
      await adminApiRequest("/admin/resources/guideLanguages", {
        method: "POST",
        body: JSON.stringify({
          guideProfileId: selected.id,
          language: newLanguage.trim(),
          proficiency: newProficiency,
        }),
      });

      const updated = await adminApiRequest<GuideProfile>(
        `/admin/resources/guides/${selected.id}`
      );

      setSelected(updated);
      setNewLanguage("");
      await fetchGuides();
      setNotice("Guide language added successfully.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to add language.");
    } finally {
      setAddingLanguage(false);
    }
  }

  async function updateLanguage(language: GuideLanguage, proficiency: string) {
    if (!selected) return;

    setNotice("");

    try {
      await adminApiRequest(`/admin/resources/guideLanguages/${language.id}`, {
        method: "PATCH",
        body: JSON.stringify({ proficiency }),
      });

      const updated = await adminApiRequest<GuideProfile>(
        `/admin/resources/guides/${selected.id}`
      );

      setSelected(updated);
      await fetchGuides();
      setNotice("Language proficiency updated.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to update proficiency.");
    }
  }

  async function toggleAvailability(guide: GuideProfile) {
    setNotice("");

    try {
      await adminApiRequest(`/admin/resources/guides/${guide.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: !guide.isAvailable }),
      });

      await fetchGuides();
      if (selected?.id === guide.id) setSelected({ ...selected, isAvailable: !guide.isAvailable });
      setNotice("Guide availability updated.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to update availability.");
    }
  }

  async function deleteGuide(guide: GuideProfile) {
    const name = `${guide.user?.firstName ?? ""} ${guide.user?.lastName ?? ""}`.trim() || "this guide";

    if (!window.confirm(
      `Soft-delete ${name}'s guide profile? The backend will prevent deletion if the guide has upcoming scheduled departures.`
    )) return;

    setNotice("");

    try {
      await adminApiRequest(`/admin/resources/guides/${guide.id}`, {
        method: "DELETE",
      });

      if (selected?.id === guide.id) setSelected(null);
      setNotice("Guide profile deleted successfully.");
      await fetchGuides();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to delete guide profile.");
    }
  }

  async function exportFile(format: "csv" | "xlsx") {
    try {
      const token = getAdminAccessToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const response = await fetch(
        `${baseUrl}/admin/resources/guides/export.${format}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!response.ok) throw new Error(`Export failed (${response.status})`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `safarnama-guide-profiles.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const cardClass = "rounded-2xl border border-white/[0.06] bg-[#111b2c] p-5";
  const inputClass = "w-full rounded-xl border border-white/[0.08] bg-[#0b1423] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50";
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
            Manage approved guide profiles, availability, languages and assignments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportFile("csv")} className={buttonClass}>
            <Download size={15} /> CSV
          </button>
          <button onClick={() => exportFile("xlsx")} className={buttonClass}>
            <FileSpreadsheet size={15} /> Excel
          </button>
          <button onClick={fetchGuides} disabled={loading} className={buttonClass}>
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-sm text-blue-300">
          <AlertCircle size={16} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")} className="ml-auto"><X size={15} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Guides", value: stats.total, icon: Users, color: "blue" },
          { label: "Available (current page)", value: stats.available, icon: UserCheck, color: "emerald" },
          { label: "Unavailable (current page)", value: stats.unavailable, icon: UserX, color: "amber" },
          { label: "Assignments (current page)", value: stats.assignments, icon: Plane, color: "violet" },
        ].map(stat => {
          const Icon = stat.icon;
          const colors: Record<string, string> = {
            blue: "bg-blue-500/10 text-blue-400",
            emerald: "bg-emerald-500/10 text-emerald-400",
            amber: "bg-amber-500/10 text-amber-400",
            violet: "bg-violet-500/10 text-violet-400",
          };

          return (
            <div key={stat.label} className={cardClass}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`rounded-xl p-3 ${colors[stat.color]}`}>
                  <Icon size={19} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`${cardClass} flex flex-col gap-3 sm:flex-row`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search guide bio..."
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {["Guide", "Experience", "Rating", "Languages", "Assignments", "Availability", "Actions"].map(header => (
                  <th key={header} className="px-4 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-500">
                  <Loader2 size={22} className="mx-auto mb-2 animate-spin" /> Loading guides...
                </td></tr>
              ) : error ? (
                <tr><td colSpan={7} className="py-16 text-center text-rose-400">
                  <AlertCircle size={22} className="mx-auto mb-2" /> {error}
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-500">
                  <Users size={25} className="mx-auto mb-2 opacity-40" /> No guide profiles found.
                </td></tr>
              ) : items.map(guide => {
                const name = `${guide.user?.firstName ?? ""} ${guide.user?.lastName ?? ""}`.trim() || "Guide";
                return (
                  <tr key={guide.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-4 py-4">
                      <p className="font-medium text-white">{name}</p>
                      <p className="mt-1 text-xs text-slate-500">{guide.user?.email ?? "—"}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-300">
                      {guide.experienceYears} years
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 text-sm text-amber-300">
                        <Star size={13} /> {guide.rating ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex max-w-[180px] flex-wrap gap-1">
                        {(guide.languages ?? []).slice(0, 3).map(language => (
                          <span key={language.id} className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
                            {language.language}
                          </span>
                        ))}
                        {!guide.languages?.length && <span className="text-xs text-slate-500">—</span>}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-300">
                      {guide.departures?.length ?? 0}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => toggleAvailability(guide)}
                        className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                          guide.isAvailable
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {guide.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <button title="View / edit guide" onClick={() => openProfile(guide)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-400">
                          <Eye size={15} />
                        </button>
                        <button title="Soft delete guide" onClick={() => deleteGuide(guide)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400">
                          <UserX size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {items.length ? (page - 1) * meta.limit + 1 : 0}
            –{(page - 1) * meta.limit + items.length} of {meta.total}
          </p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => setPage(current => current - 1)} className={buttonClass}>
              <ChevronLeft size={15} /> Previous
            </button>
            <span className="px-2 text-xs text-slate-400">{page} / {Math.max(meta.pages, 1)}</span>
            <button disabled={page >= meta.pages || loading} onClick={() => setPage(current => current + 1)} className={buttonClass}>
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => !saving && setSelected(null)}>
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#101a2a] shadow-2xl"
            onClick={event => event.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-white/[0.06] p-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">Guide profile</p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {selected.user?.firstName} {selected.user?.lastName}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{selected.user?.email}</p>
              </div>
              <button onClick={() => setSelected(null)} disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18} /></button>
            </div>

            <div className="space-y-6 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Briefcase size={14} /> Experience years</div>
                  <input type="number" min="0" step="1" value={experienceYears}
                    onChange={event => setExperienceYears(event.target.value)} className={`${inputClass} mt-2`} />
                </div>
                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500"><Star size={14} /> Rating (0–5)</div>
                  <input type="number" min="0" max="5" step="0.1" value={rating}
                    onChange={event => setRating(event.target.value)} placeholder="Not rated" className={`${inputClass} mt-2`} />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">Biography</label>
                <textarea rows={4} value={bio} onChange={event => setBio(event.target.value)}
                  className={inputClass} placeholder="Guide biography..." />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">Certifications (JSON or text)</label>
                <textarea rows={4} value={certifications} onChange={event => setCertifications(event.target.value)}
                  className={`${inputClass} font-mono text-xs`} placeholder='["First Aid", "Tourism Diploma"]' />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div>
                  <p className="text-sm font-medium text-white">Guide availability</p>
                  <p className="mt-1 text-xs text-slate-500">Whether this guide can accept new assignments</p>
                </div>
                <button onClick={() => setIsAvailable(value => !value)}
                  className={`rounded-full border px-3 py-2 text-xs font-semibold ${
                    isAvailable ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                  }`}>
                  {isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
                </button>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Languages size={14} /> Languages & proficiency
                </div>
                <div className="space-y-2">
                  {(selected.languages ?? []).map(language => (
                    <div key={language.id} className="flex flex-col gap-2 rounded-xl bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm text-white">{language.language}</span>
                      <select value={language.proficiency ?? "INTERMEDIATE"}
                        onChange={event => updateLanguage(language, event.target.value)}
                        className={`${inputClass} sm:max-w-[190px]`}>
                        {PROFICIENCY_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </div>
                  ))}
                  {!selected.languages?.length && <p className="text-sm text-slate-500">No languages added.</p>}
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_190px_auto]">
                  <input value={newLanguage} onChange={event => setNewLanguage(event.target.value)}
                    placeholder="Add language" className={inputClass} />
                  <select value={newProficiency} onChange={event => setNewProficiency(event.target.value)} className={inputClass}>
                    {PROFICIENCY_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                  <button onClick={addLanguage} disabled={addingLanguage || !newLanguage.trim()} className={buttonClass}>
                    {addingLanguage ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                    Add
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Language records can be added or updated here. The current backend does not provide safe language deletion.
                </p>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Plane size={14} /> Assigned departures
                </div>
                {(selected.departures ?? []).length ? (
                  <div className="space-y-2">
                    {selected.departures!.map(assignment => (
                      <div key={assignment.id} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                        <p className="text-sm font-medium text-white">Departure ID: {assignment.departureId}</p>
                        <p className="mt-1 text-xs text-slate-500">Assigned: {formatDate(assignment.assignedAt)}</p>
                        {assignment.notes && <p className="mt-2 text-xs text-slate-400">{assignment.notes}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No departure assignments recorded.</p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-white/[0.06] pt-4 sm:flex-row sm:justify-end">
                <button onClick={() => setSelected(null)} disabled={saving} className={buttonClass}>Cancel</button>
                <button onClick={saveProfile} disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
