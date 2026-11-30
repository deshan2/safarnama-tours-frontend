"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Languages,
  Search,
  Plus,
  Pencil,
  Download,
  X,
  RefreshCw,
  Globe,
  FileText,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { adminApiRequest, getAdminAccessToken } from "@/lib/admin-api";

type Translation = {
  id: string;
  locale: string;
  group: string;
  key: string;
  value: string;
  updatedAt?: string;
};

type Language = {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  direction: string;
  isDefault: boolean;
  isActive: boolean;
};

type ResourceResponse<T> = {
  items?: T[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

type Tab = "translations" | "languages";

const emptyTranslation = {
  locale: "en",
  group: "",
  key: "",
  value: "",
};

const emptyLanguage = {
  code: "",
  name: "",
  nativeName: "",
  direction: "LTR",
  isDefault: false,
  isActive: true,
};

function readPermissions(): string[] {
  const token = getAdminAccessToken();
  if (!token) return [];

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));

    const permissions = Array.isArray(parsed.permissions)
      ? parsed.permissions
      : [];

    if (Array.isArray(parsed.roles) && parsed.roles.includes("Super Admin")) {
      return [...new Set([...permissions, "*"])];
    }

    return permissions;
  } catch {
    return [];
  }
}

function canAccess(permissions: string[], permission: string) {
  return (
    permissions.includes("*") ||
    permissions.includes(permission) ||
    permissions.includes(`${permission.split(".")[0]}.*`)
  );
}

export default function TranslationsPage() {
  const [tab, setTab] = useState<Tab>("translations");
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState("");
  const [localeFilter, setLocaleFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTranslation, setEditingTranslation] = useState<Translation | null>(null);
  const [editingLanguage, setEditingLanguage] = useState<Language | null>(null);
  const [translationForm, setTranslationForm] = useState(emptyTranslation);
  const [languageForm, setLanguageForm] = useState(emptyLanguage);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const permissions = useMemo(() => readPermissions(), []);
  const canViewLanguages = canAccess(permissions, "settings.view");
  const canCreateTranslation = canAccess(permissions, "translations.create");
  const canUpdateTranslation = canAccess(permissions, "translations.update");
  const canExport = canAccess(permissions, "translations.export");
  const canCreateLanguage = canAccess(permissions, "settings.create");
  const canUpdateLanguage = canAccess(permissions, "settings.update");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ page: "1", limit: "100" });
      if (search.trim()) params.set("search", search.trim());

      const translationResponse = await adminApiRequest<ResourceResponse<Translation>>(
        `/admin/resources/translations?${params.toString()}`
      );

      setTranslations(
        Array.isArray(translationResponse?.items)
          ? translationResponse.items
          : []
      );

      if (canViewLanguages) {
        const languageResponse = await adminApiRequest<ResourceResponse<Language>>(
          "/admin/resources/languages?page=1&limit=100"
        );

        setLanguages(
          Array.isArray(languageResponse?.items)
            ? languageResponse.items
            : []
        );
      } else {
        setLanguages([]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load translation data."
      );
    } finally {
      setLoading(false);
    }
  }, [search, canViewLanguages]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredTranslations = useMemo(() => {
    return translations.filter((item) => {
      return localeFilter === "all" || item.locale === localeFilter;
    });
  }, [translations, localeFilter]);

  function openCreateTranslation() {
    setEditingTranslation(null);
    setTranslationForm({
      ...emptyTranslation,
      locale: languages.find((language) => language.isDefault)?.code || "en",
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditTranslation(item: Translation) {
    setEditingTranslation(item);
    setTranslationForm({
      locale: item.locale,
      group: item.group,
      key: item.key,
      value: item.value,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openCreateLanguage() {
    setEditingLanguage(null);
    setLanguageForm(emptyLanguage);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditLanguage(item: Language) {
    setEditingLanguage(item);
    setLanguageForm({
      code: item.code,
      name: item.name,
      nativeName: item.nativeName,
      direction: item.direction,
      isDefault: item.isDefault,
      isActive: item.isActive,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function saveTranslation() {
    const locale = translationForm.locale.trim();
    const group = translationForm.group.trim();
    const key = translationForm.key.trim();
    const value = translationForm.value.trim();

    if (!locale || !group || !key || !value) {
      setError("Please complete all translation fields.");
      return;
    }

    const duplicate = translations.some(
      (item) =>
        item.id !== editingTranslation?.id &&
        item.locale.toLowerCase() === locale.toLowerCase() &&
        item.group.toLowerCase() === group.toLowerCase() &&
        item.key.toLowerCase() === key.toLowerCase()
    );

    if (duplicate) {
      setError("A translation with this language, group and key already exists.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingTranslation) {
        await adminApiRequest(
          `/admin/resources/translations/${editingTranslation.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ locale, group, key, value }),
          }
        );
        setSuccess("Translation updated successfully.");
      } else {
        await adminApiRequest("/admin/resources/translations", {
          method: "POST",
          body: JSON.stringify({ locale, group, key, value }),
        });
        setSuccess("Translation created successfully.");
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save translation."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveLanguage() {
    const payload = {
      code: languageForm.code.trim().toLowerCase(),
      name: languageForm.name.trim(),
      nativeName: languageForm.nativeName.trim(),
      direction: languageForm.direction,
      isDefault: languageForm.isDefault,
      isActive: languageForm.isActive,
    };

    if (!payload.code || !payload.name || !payload.nativeName) {
      setError("Please complete the language code and both language names.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingLanguage) {
        await adminApiRequest(
          `/admin/resources/languages/${editingLanguage.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setSuccess("Language updated successfully.");
      } else {
        await adminApiRequest("/admin/resources/languages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Language added successfully.");
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save language."
      );
    } finally {
      setSaving(false);
    }
  }

  async function exportTranslations(format: "csv" | "xlsx") {
    setExporting(true);
    setError("");

    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
      const token = getAdminAccessToken();

      const response = await fetch(
        `${baseUrl}/admin/resources/translations/export.${format}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!response.ok) {
        throw new Error("Translation export failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `safarnama-translations.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-[#0a1220] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500";
  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400";

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3">
              <Languages className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Translations
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Manage interface strings and supported languages
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#111c2d] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-800 bg-[#0c1524] p-1">
          <button
            onClick={() => {
              setTab("translations");
              setModalOpen(false);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              tab === "translations"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FileText className="h-4 w-4" />
            Interface strings
          </button>

          {canViewLanguages && (
            <button
              onClick={() => {
                setTab("languages");
                setModalOpen(false);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                tab === "languages"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Globe className="h-4 w-4" />
              Languages
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {tab === "translations" && canExport && (
            <>
              <button
                onClick={() => void exportTranslations("csv")}
                disabled={exporting}
                className="rounded-xl border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="mr-2 inline h-4 w-4" />
                CSV
              </button>
              <button
                onClick={() => void exportTranslations("xlsx")}
                disabled={exporting}
                className="rounded-xl border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="mr-2 inline h-4 w-4" />
                Excel
              </button>
            </>
          )}

          {tab === "translations" && canCreateTranslation && (
            <button
              onClick={openCreateTranslation}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <Plus className="mr-2 inline h-4 w-4" />
              Add translation
            </button>
          )}

          {tab === "languages" && canCreateLanguage && (
            <button
              onClick={openCreateLanguage}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <Plus className="mr-2 inline h-4 w-4" />
              Add language
            </button>
          )}
        </div>
      </div>

      {tab === "translations" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search locale, group, key or value..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              value={localeFilter}
              onChange={(event) => setLocaleFilter(event.target.value)}
              className={inputClass}
            >
              <option value="all">All languages</option>
              {languages.map((language) => (
                <option key={language.id} value={language.code}>
                  {language.name} ({language.code})
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1726]">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">Interface strings</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {filteredTranslations.length} records displayed
                </p>
              </div>
              <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300">
                Translation records
              </span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-400">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Loading translations...
              </div>
            ) : filteredTranslations.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Languages className="mx-auto h-9 w-9 text-slate-600" />
                <p className="mt-3 font-medium text-slate-300">
                  No translations found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  No matching records were returned by the API.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#111e30] text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Language</th>
                      <th className="px-5 py-3.5">Group</th>
                      <th className="px-5 py-3.5">Key</th>
                      <th className="px-5 py-3.5">Value</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredTranslations.map((item) => (
                      <tr key={item.id} className="transition hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-blue-500/10 px-2.5 py-1 font-semibold text-blue-300">
                            {item.locale}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-300">{item.group}</td>
                        <td className="px-5 py-4 font-mono text-xs text-slate-300">
                          {item.key}
                        </td>
                        <td className="max-w-[360px] px-5 py-4 text-slate-400">
                          <span className="block truncate">{item.value}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {canUpdateTranslation && (
                            <button
                              onClick={() => openEditTranslation(item)}
                              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                              title="Edit translation"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1726]">
          <div className="border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold text-white">Supported languages</h2>
            <p className="mt-1 text-xs text-slate-500">
              Configure language codes, display names and text direction
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-400">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Loading languages...
            </div>
          ) : languages.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Globe className="mx-auto h-9 w-9 text-slate-600" />
              <p className="mt-3 font-medium text-slate-300">No languages found</p>
              <p className="mt-1 text-sm text-slate-500">
                No language records were returned by the API.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {languages.map((language) => (
                <div
                  key={language.id}
                  className="rounded-xl border border-slate-800 bg-[#101d2e] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">
                          {language.name}
                        </h3>
                        {language.isDefault && (
                          <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[10px] font-bold uppercase text-blue-300">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-400">
                        {language.nativeName}
                      </p>
                    </div>
                    {canUpdateLanguage && (
                      <button
                        onClick={() => openEditLanguage(language)}
                        className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-blue-500/50 hover:text-blue-300"
                        title="Edit language"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <span className="font-mono text-xs text-slate-400">
                      {language.code.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">
                        {language.direction}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          language.isActive
                            ? "bg-emerald-500/10 text-emerald-300"
                            : "bg-slate-700/50 text-slate-400"
                        }`}
                      >
                        {language.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-slate-700 bg-[#0d1626] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">
                  {tab === "translations"
                    ? editingTranslation
                      ? "Edit translation"
                      : "Add translation"
                    : editingLanguage
                      ? "Edit language"
                      : "Add language"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Changes are saved through the admin API
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                title="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {tab === "translations" ? (
                <>
                  <div>
                    <label className={labelClass}>Language / Locale</label>
                    {languages.length > 0 ? (
                      <select
                        value={translationForm.locale}
                        onChange={(event) =>
                          setTranslationForm({
                            ...translationForm,
                            locale: event.target.value,
                          })
                        }
                        className={inputClass}
                      >
                        {languages
                          .filter((language) => language.isActive)
                          .map((language) => (
                            <option key={language.id} value={language.code}>
                              {language.name} ({language.code})
                            </option>
                          ))}
                      </select>
                    ) : (
                      <input
                        value={translationForm.locale}
                        onChange={(event) =>
                          setTranslationForm({
                            ...translationForm,
                            locale: event.target.value,
                          })
                        }
                        placeholder="en"
                        className={inputClass}
                      />
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>Group</label>
                    <input
                      value={translationForm.group}
                      onChange={(event) =>
                        setTranslationForm({
                          ...translationForm,
                          group: event.target.value,
                        })
                      }
                      placeholder="common"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Translation key</label>
                    <input
                      value={translationForm.key}
                      onChange={(event) =>
                        setTranslationForm({
                          ...translationForm,
                          key: event.target.value,
                        })
                      }
                      placeholder="welcome_message"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Translated value</label>
                    <textarea
                      rows={4}
                      value={translationForm.value}
                      onChange={(event) =>
                        setTranslationForm({
                          ...translationForm,
                          value: event.target.value,
                        })
                      }
                      placeholder="Enter translated interface text..."
                      className={inputClass}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className={labelClass}>Language code</label>
                    <input
                      value={languageForm.code}
                      onChange={(event) =>
                        setLanguageForm({
                          ...languageForm,
                          code: event.target.value,
                        })
                      }
                      placeholder="en"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Language name</label>
                    <input
                      value={languageForm.name}
                      onChange={(event) =>
                        setLanguageForm({
                          ...languageForm,
                          name: event.target.value,
                        })
                      }
                      placeholder="English"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Native name</label>
                    <input
                      value={languageForm.nativeName}
                      onChange={(event) =>
                        setLanguageForm({
                          ...languageForm,
                          nativeName: event.target.value,
                        })
                      }
                      placeholder="English"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Text direction</label>
                    <select
                      value={languageForm.direction}
                      onChange={(event) =>
                        setLanguageForm({
                          ...languageForm,
                          direction: event.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="LTR">Left to right (LTR)</option>
                      <option value="RTL">Right to left (RTL)</option>
                    </select>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center gap-3 rounded-xl border border-slate-700 p-3 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={languageForm.isDefault}
                        onChange={(event) =>
                          setLanguageForm({
                            ...languageForm,
                            isDefault: event.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-blue-500"
                      />
                      Default language
                    </label>
                    <label className="flex items-center gap-3 rounded-xl border border-slate-700 p-3 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={languageForm.isActive}
                        onChange={(event) =>
                          setLanguageForm({
                            ...languageForm,
                            isActive: event.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-blue-500"
                      />
                      Active language
                    </label>
                  </div>
                </>
              )}

              {error && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 px-5 py-4">
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  void (tab === "translations"
                    ? saveTranslation()
                    : saveLanguage())
                }
                disabled={
                  saving ||
                  (tab === "translations" &&
                    (editingTranslation
                      ? !canUpdateTranslation
                      : !canCreateTranslation)) ||
                  (tab === "languages" &&
                    (editingLanguage
                      ? !canUpdateLanguage
                      : !canCreateLanguage))
                }
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}