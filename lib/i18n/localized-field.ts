import type { Lang } from "@/types/i18n";

export function localizedField<T extends object>(item: T, field: string, language: Lang): string {
  const record = item as Record<string, unknown>;
  const suffix = language === "ur" ? "Ur" : language === "ar" ? "Ar" : "";
  const localized = suffix ? record[`${field}${suffix}`] : undefined;
  const value = localized ?? record[field];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}
