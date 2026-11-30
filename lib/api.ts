const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

const CUSTOMER_ACCESS_KEY = "safarnama_customer_access_token";
const CUSTOMER_REFRESH_KEY = "safarnama_customer_refresh_token";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  expiresIn?: string | number;
  user?: unknown;
};

export function saveAuth(tokens: AuthTokens): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(CUSTOMER_ACCESS_KEY, tokens.accessToken);
  localStorage.setItem(CUSTOMER_REFRESH_KEY, tokens.refreshToken);
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}
