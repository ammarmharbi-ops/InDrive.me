const API_BASE = import.meta.env.VITE_API_BASE ?? "";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
}

export class HttpError extends Error implements ApiError {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends RequestInit {
  token?: string | null;
  method?: HttpMethod;
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, method = "GET", headers, body, ...rest } = options;

  if (!API_BASE) {
    throw new Error("VITE_API_BASE is not configured");
  }

  const mergedHeaders: HeadersInit = {
    "Content-Type": "application/json",
    ...(headers ?? {}),
  };

  if (token) {
    mergedHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: mergedHeaders,
    body,
    ...rest,
  });

  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload?.message ?? "Request failed";
    throw new HttpError(message, response.status, payload);
  }

  return payload as T;
}

export function apiGet<T>(path: string, token?: string | null): Promise<T> {
  return apiFetch<T>(path, { method: "GET", token });
}

export function apiPost<T>(path: string, data: unknown, token?: string | null): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export function apiPatch<T>(path: string, data: unknown, token?: string | null): Promise<T> {
  return apiFetch<T>(path, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
  });
}

export function apiDelete<T>(path: string, token?: string | null): Promise<T> {
  return apiFetch<T>(path, {
    method: "DELETE",
    token,
  });
}
