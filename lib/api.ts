const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api").replace(/\/$/, "");
const CUSTOMER_ACCESS_KEY = "safarnama_customer_access_token";
const CUSTOMER_REFRESH_KEY = "safarnama_customer_refresh_token";

export type AuthTokens = { accessToken: string; refreshToken: string; tokenType?: string; expiresIn?: string | number; user?: any };
export type ApiEnvelope<T> = { success?: boolean; data?: T; items?: T; meta?: any };

export function getAccessToken(): string | null {
  return typeof window === "undefined" ? null : window.localStorage.getItem(CUSTOMER_ACCESS_KEY);
}
export function saveAuth(tokens: AuthTokens): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOMER_ACCESS_KEY, tokens.accessToken);
  window.localStorage.setItem(CUSTOMER_REFRESH_KEY, tokens.refreshToken);
  window.dispatchEvent(new Event("safarnama-auth-changed"));
}
export function clearAuth(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CUSTOMER_ACCESS_KEY);
  window.localStorage.removeItem(CUSTOMER_REFRESH_KEY);
  window.dispatchEvent(new Event("safarnama-auth-changed"));
}
export function isAuthenticated(): boolean { return !!getAccessToken(); }

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refreshToken = window.localStorage.getItem(CUSTOMER_REFRESH_KEY);
  if (!refreshToken) return null;
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken }) });
    if (!response.ok) { clearAuth(); return null; }
    const data = await response.json() as AuthTokens;
    if (!data.accessToken || !data.refreshToken) { clearAuth(); return null; }
    saveAuth(data);
    return data.accessToken;
  } catch { return null; }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = new Headers(options.headers);
  if (!isForm && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = getAccessToken();
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  const execute = (h: Headers) => fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, { ...options, headers: h, credentials: "include" });
  let response = await execute(headers);
  if (response.status === 401 && token && !path.startsWith("/auth/")) {
    const refreshed = await refreshAccessToken();
    if (refreshed) { headers.set("Authorization", `Bearer ${refreshed}`); response = await execute(headers); }
    else if (typeof window !== "undefined") clearAuth();
  }
  const raw = await response.text();
  let payload: any = null;
  if (raw) { try { payload = JSON.parse(raw); } catch { payload = raw; } }
  if (!response.ok) {
    const message = payload && typeof payload === "object" ? (payload.message || payload.error || payload.detail) : null;
    throw new Error(Array.isArray(message) ? message.join(" ") : message || `Request failed (${response.status})`);
  }
  return payload as T;
}

export async function uploadFile<T>(path: string, file: File, fields: Record<string, string> = {}): Promise<T> {
  const body = new FormData(); body.append("file", file);
  Object.entries(fields).forEach(([key, value]) => body.append(key, value));
  return apiRequest<T>(path, { method: "POST", body });
}

export function unwrapItems<T>(value: any): T[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.data?.items)) return value.data.items;
  return [];
}

export async function downloadAuthenticatedFile(path: string, filename: string): Promise<void> {
  const headers = new Headers();
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response = await fetch(`${API_BASE_URL}${path}`, { headers, credentials: "include" });
  if (response.status === 401 && token) {
    const refreshed = await refreshAccessToken();
    if (refreshed) { headers.set("Authorization", `Bearer ${refreshed}`); response = await fetch(`${API_BASE_URL}${path}`, { headers, credentials: "include" }); }
    else clearAuth();
  }
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  const blob = await response.blob(); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}
