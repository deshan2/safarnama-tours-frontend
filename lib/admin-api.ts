const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

const ADMIN_ACCESS_KEY = "safarnama_admin_access_token";
const ADMIN_REFRESH_KEY = "safarnama_admin_refresh_token";

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
};

export type AdminAuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  expiresIn?: string | number;
  user?: unknown;
};

export class AdminApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

function unwrapResponse<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === "object" &&
    "success" in body &&
    "data" in body
  ) {
    return (body as ApiEnvelope<T>).data;
  }

  return body as T;
}

async function readError(response: Response): Promise<AdminApiError> {
  let message = `Request failed (${response.status})`;

  try {
    const body = await response.json();
    message = body.message || body.error || message;

    if (Array.isArray(message)) {
      message = message.join(", ");
    }
  } catch {}

  return new AdminApiError(message, response.status);
}

export function getAdminAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_ACCESS_KEY);
}

export function getAdminRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_REFRESH_KEY);
}

export function saveAdminAuth(tokens: AdminAuthTokens): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(ADMIN_ACCESS_KEY, tokens.accessToken);
  localStorage.setItem(ADMIN_REFRESH_KEY, tokens.refreshToken);
}

export function clearAdminAuth(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(ADMIN_ACCESS_KEY);
  localStorage.removeItem(ADMIN_REFRESH_KEY);
}

async function refreshAdminAuth(): Promise<boolean> {
  const refreshToken = getAdminRefreshToken();

  if (!refreshToken) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      clearAdminAuth();
      return false;
    }

    const body: unknown = await response.json();
    const tokens = unwrapResponse<AdminAuthTokens>(body);

    if (!tokens?.accessToken || !tokens?.refreshToken) {
      clearAdminAuth();
      return false;
    }

    saveAdminAuth(tokens);
    return true;
  } catch {
    return false;
  }
}

export async function adminApiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const isAuthEndpoint =
    path.startsWith("/auth/login") ||
    path.startsWith("/auth/refresh") ||
    path.startsWith("/auth/logout");

  const makeRequest = () => {
    const token = getAdminAccessToken();

    return fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && !isAuthEndpoint
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options?.headers,
      },
    });
  };

  let response = await makeRequest();

  if (
    response.status === 401 &&
    !isAuthEndpoint &&
    getAdminRefreshToken()
  ) {
    const refreshed = await refreshAdminAuth();

    if (refreshed) {
      response = await makeRequest();
    }
  }

  if (!response.ok) {
    throw await readError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json();
  return unwrapResponse<T>(body);
}

export async function adminLogin(
  identifier: string,
  password: string,
): Promise<AdminAuthTokens> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: identifier.trim(),
      password,
    }),
  });

  if (!response.ok) {
    throw await readError(response);
  }

  const body: unknown = await response.json();
  const tokens = unwrapResponse<AdminAuthTokens>(body);

  if (!tokens?.accessToken || !tokens?.refreshToken) {
    throw new Error("Invalid authentication response.");
  }

  saveAdminAuth(tokens);

  try {
    await adminApiRequest("/admin/dashboard/overview");
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 403) {
      await adminLogout();
      throw new Error("This account does not have Admin Dashboard access.");
    }

    throw error;
  }

  return tokens;
}

export async function adminLogout(): Promise<void> {
  const refreshToken = getAdminRefreshToken();

  try {
    if (refreshToken) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    clearAdminAuth();
  }
}