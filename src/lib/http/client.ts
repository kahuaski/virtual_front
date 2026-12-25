import { showGlobalError } from "@/lib/ui/alerts";
import { useLoadingStore } from "@/store/loading-store";
import { ApiError, createNetworkError, parseApiError } from "./api-error";

export interface HttpClientConfig {
  baseUrl: string;
  getAccessToken: () => string | null;
  refreshAccessToken?: () => Promise<string | null>;
}

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  params?: object;
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
  skipAuth?: boolean;
  skipRefresh?: boolean;
  silent?: boolean;
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export const LOCAL_API_BASE_URL = "http://localhost:3000/api/v0";
export const PRODUCTION_API_BASE_URL =
  "https://smoggy-zitella-tranqui-45397858.apps.mistral.run/api/v0";
export const SAME_ORIGIN_API_PROXY_PATH = "/api/v0";

export function resolveDefaultApiBaseUrl(options?: {
  apiBaseUrl?: string;
  nodeEnv?: string;
}): string {
  const explicitUrl = options?.apiBaseUrl?.trim();

  if (explicitUrl) {
    return explicitUrl.replace(/\/+$/, "");
  }

  return (
    options?.nodeEnv === "production"
      ? PRODUCTION_API_BASE_URL
      : LOCAL_API_BASE_URL
  ).replace(/\/+$/, "");
}

export function resolveRuntimeApiBaseUrl(options?: {
  apiBaseUrl?: string;
  nodeEnv?: string;
  browserOrigin?: string | null;
  disableProxy?: boolean;
}): string {
  const targetUrl = resolveDefaultApiBaseUrl({
    apiBaseUrl: options?.apiBaseUrl,
    nodeEnv: options?.nodeEnv,
  });

  if (options?.disableProxy || options?.nodeEnv === "test") {
    return targetUrl;
  }

  const browserOrigin = options?.browserOrigin?.trim();
  if (!browserOrigin) {
    return targetUrl;
  }

  try {
    const parsedTarget = new URL(targetUrl);
    const parsedBrowser = new URL(browserOrigin);
    if (parsedTarget.origin !== parsedBrowser.origin) {
      return SAME_ORIGIN_API_PROXY_PATH;
    }
  } catch {
    return targetUrl;
  }

  return targetUrl;
}

const defaultBaseUrl = resolveRuntimeApiBaseUrl({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  nodeEnv: process.env.NODE_ENV,
  browserOrigin:
    typeof window !== "undefined" ? window.location?.origin : null,
  disableProxy: process.env.NEXT_PUBLIC_DISABLE_API_PROXY === "true",
});

if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_API_BASE_URL?.trim()
) {
  console.warn(
    "[http/client] NEXT_PUBLIC_API_BASE_URL no está definida en producción; usando URL de respaldo por defecto.",
  );
}

let config: HttpClientConfig = {
  baseUrl: defaultBaseUrl,
  getAccessToken: () => null,
};

export function configureHttpClient(next: Partial<HttpClientConfig>): void {
  config = { ...config, ...next };
}

export function getApiBaseUrl(): string {
  return config.baseUrl;
}

export function getHttpAccessToken(): string | null {
  return config.getAccessToken();
}

export async function refreshHttpAccessToken(): Promise<string | null> {
  if (!config.refreshAccessToken) {
    return null;
  }

  return config.refreshAccessToken();
}

function buildUrl(path: string, params?: object): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const rawTarget = `${config.baseUrl}${normalizedPath}`;
  const isAbsolute = /^https?:\/\//i.test(rawTarget);
  const baseOrigin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "http://localhost";
  const url = isAbsolute
    ? new URL(rawTarget)
    : new URL(rawTarget, baseOrigin);

  if (params) {
    const entries = Object.entries(params) as [string, QueryValue][];

    for (const [key, value] of entries) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      url.searchParams.set(key, String(value));
    }
  }

  return isAbsolute ? url.toString() : `${url.pathname}${url.search}`;
}

function shouldRefresh(path: string): boolean {
  return !["/auth/sign-in", "/auth/refresh", "/auth/revoke"].some((authPath) =>
    path.startsWith(authPath),
  );
}

function isExpectedAuthFailure(path: string, error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return false;
  }

  if (
    (error.status === 400 || error.status === 401) &&
    ["/auth/refresh", "/auth/revoke"].some((authPath) =>
      path.startsWith(authPath),
    )
  ) {
    return true;
  }

  return error.status === 401 && path.startsWith("/auth/me");
}

function normalizeError(error: unknown): unknown {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error && error.name === "AbortError") {
    return error;
  }

  return createNetworkError(error);
}

async function performFetch(
  url: string,
  method: HttpMethod,
  options: RequestOptions,
  tokenOverride?: string | null,
): Promise<Response> {
  const headers = new Headers();
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      if (value) {
        headers.set(key, value);
      }
    }
  }

  const token = options.skipAuth
    ? null
    : (tokenOverride ?? config.getAccessToken());

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(url, {
    method,
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
    credentials: "include",
    cache: "no-store",
    signal: options.signal,
  });
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();

  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError({
      status: response.status,
      message: "La API devolvió una respuesta JSON inválida",
      code: "INVALID_JSON",
      raw: text,
    });
  }
}

export async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = buildUrl(path, options.params);
  const loading = useLoadingStore.getState();

  loading.start();

  try {
    let response = await performFetch(url, method, options);

    if (
      response.status === 401 &&
      !options.skipRefresh &&
      shouldRefresh(path) &&
      config.refreshAccessToken
    ) {
      const accessToken = await config.refreshAccessToken();

      if (accessToken) {
        response = await performFetch(url, method, options, accessToken);
      }
    }

    return await readResponse<T>(response);
  } catch (error) {
    const normalized = normalizeError(error);

    if (normalized instanceof Error && normalized.name === "AbortError") {
      throw normalized;
    }

    if (!options.silent && !isExpectedAuthFailure(path, normalized)) {
      showGlobalError(normalized);
    }

    throw normalized;
  } finally {
    loading.end();
  }
}

export const http = {
  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>("GET", path, options);
  },
  post<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>("POST", path, options);
  },
  put<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>("PUT", path, options);
  },
  patch<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>("PATCH", path, options);
  },
  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>("DELETE", path, options);
  },
};
