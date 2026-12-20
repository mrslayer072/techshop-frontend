import { storage, type StoredAuth } from "./authStorage";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000/api";

interface ApiError {
  message: string;
  code: string;
  details?: unknown;
  status: number;
}

export class ApiRequestError extends Error implements ApiError {
  code: string;
  details?: unknown;
  status: number;
  constructor(apiError: ApiError) {
    super(apiError.message);
    this.name = "ApiRequestError";
    this.code = apiError.code;
    this.details = apiError.details;
    this.status = apiError.status;
  }
}

type Options = Omit<RequestInit, "body"> & { json?: unknown };

/**
 * Single in-flight refresh promise — if ten requests all 401 at once we
 * only want one refresh call to run, and the others should wait for it.
 */
let refreshInFlight: Promise<void> | null = null;

async function refreshTokens(auth: StoredAuth) {
  const { refreshToken } = auth;
  try {
    const next = await request<StoredAuth>("/auth/refresh", {
      method: "POST",
      json: { refreshToken },
    });
    // A logout or login in another tab may have replaced this session.
    const current = storage.get();
    if (current?.refreshToken === refreshToken) {
      storage.set({ ...next, user: { ...current.user, ...next.user } });
    }
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      if (storage.get()?.refreshToken === refreshToken) storage.clear();
      return;
    }
    throw error;
  }
}

async function request<T>(
  path: string,
  init: Options = {},
  retry = true,
): Promise<T> {
  const { json, ...options } = init;
  const headers = new Headers(options.headers);
  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const needsAuth =
    path === "/auth/me" ||
    path.startsWith("/user/") ||
    path.startsWith("/orders");
  const auth = needsAuth ? storage.get() : null;
  if (auth?.accessToken) {
    headers.set("Authorization", `Bearer ${auth.accessToken}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    body: JSON.stringify(json),
  });

  // 401 with a still-valid refresh token → try once to recover silently.
  if (res.status === 401 && retry && auth?.refreshToken) {
    if (storage.get()?.accessToken === auth.accessToken) {
      refreshInFlight ??= refreshTokens(auth).finally(() => {
        refreshInFlight = null;
      });
      await refreshInFlight;
    }
    if (storage.get()?.user.id === auth.user.id) {
      return request<T>(path, init, false);
    }
  }

  // 204 No Content — nothing to parse.
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err: ApiError = body?.error
      ? { ...body.error, status: res.status }
      : {
          message: res.statusText || "خطا در ارتباط با سرور",
          code: "HTTP_ERROR",
          status: res.status,
        };
    throw new ApiRequestError(err);
  }

  if (body?.data == null) throw new Error("Missing API response data");
  return body.data as T;
}

export const apiClient = {
  get: <T>(path: string, init?: Options) =>
    request<T>(path, { ...init, method: "GET" }),
  post: <T>(path: string, json?: unknown, init?: Options) =>
    request<T>(path, { ...init, method: "POST", json }),
  patch: <T>(path: string, json?: unknown, init?: Options) =>
    request<T>(path, { ...init, method: "PATCH", json }),
  delete: <T>(path: string, init?: Options) =>
    request<T>(path, { ...init, method: "DELETE" }),
};
