export type Locale = "en" | "ur" | "ar";
export type Currency = "PKR" | "USD" | "AED" | "EUR";

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}