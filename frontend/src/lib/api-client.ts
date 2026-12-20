import type { ApiEnvelope } from "./api-types";

const ACCESS_TOKEN_KEY = "yss_api_access_token";
const REFRESH_TOKEN_KEY = "yss_api_refresh_token";
const GUEST_ID_KEY = "yss_api_guest_id";

export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://68.233.115.255:4000/api/v1"
  ).replace(/\/+$/, "");
}

export function resolveApiImageUrl(url?: string | null): string {
  if (!url) return "/images/hero-gifting.svg";
  if (url.startsWith("/api/")) {
    const origin = getApiBaseUrl().replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
    return origin ? `${origin}${url}` : url;
  }
  return url;
}

export function getStoredTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null };
  }
  return {
    accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
  };
}

export function setStoredTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getGuestId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(GUEST_ID_KEY, id);
  }
  return id;
}

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function rotateRefreshToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const { refreshToken } = getStoredTokens();
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearStoredTokens();
        return null;
      }
      const json = (await res.json()) as ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
      }>;
      if (json.data?.accessToken && json.data?.refreshToken) {
        setStoredTokens(json.data.accessToken, json.data.refreshToken);
        return json.data.accessToken;
      }
      clearStoredTokens();
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<ApiEnvelope<T>> {
  const { skipAuth, headers: customHeaders, ...rest } = options;
  const { accessToken } = getStoredTokens();
  const headers = new Headers(customHeaders);

  if (!(rest.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!skipAuth && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (typeof window !== "undefined") {
    headers.set("x-guest-id", getGuestId());
  }

  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  let response = await fetch(url, { ...rest, headers });

  if (response.status === 401 && !skipAuth && accessToken) {
    const newAccess = await rotateRefreshToken();
    if (newAccess) {
      headers.set("Authorization", `Bearer ${newAccess}`);
      response = await fetch(url, { ...rest, headers });
    }
  }

  const text = await response.text();
  const parsed = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new ApiError(
      parsed.message || `Request failed (${response.status})`,
      response.status,
      parsed.errorCode
    );
  }

  return parsed as ApiEnvelope<T>;
}

export const apiClient = {
  get: <T>(path: string, signal?: AbortSignal) =>
    apiRequest<T>(path, { method: "GET", signal }),
  post: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    apiRequest<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
      signal,
    }),
  patch: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    apiRequest<T>(path, {
      method: "PATCH",
      body: JSON.stringify(body ?? {}),
      signal,
    }),
  put: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    apiRequest<T>(path, {
      method: "PUT",
      body: JSON.stringify(body ?? {}),
      signal,
    }),
  delete: <T>(path: string, signal?: AbortSignal) =>
    apiRequest<T>(path, { method: "DELETE", signal }),
};
