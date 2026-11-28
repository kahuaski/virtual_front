export interface ApiErrorOptions {
  status: number;
  message: string;
  code?: string;
  error?: string;
  details?: string[];
  raw?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly error?: string;
  readonly details: string[];
  readonly raw: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.error = options.error;
    this.details = options.details ?? [];
    this.raw = options.raw;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Error inesperado";
}

interface ErrorBody {
  statusCode?: unknown;
  message?: unknown;
  error?: unknown;
  errorCode?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseDetails(message: unknown): string[] {
  if (Array.isArray(message)) {
    return message.filter((item): item is string => typeof item === "string");
  }

  if (typeof message === "string") {
    return [message];
  }

  return [];
}

export async function parseApiError(response: Response): Promise<ApiError> {
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    body = undefined;
  }

  const record: ErrorBody = isRecord(body) ? body : {};
  const details = parseDetails(record.message);
  const status =
    typeof record.statusCode === "number" ? record.statusCode : response.status;
  const error =
    typeof record.error === "string" && record.error.length > 0
      ? record.error
      : undefined;
  const code =
    typeof record.errorCode === "string" && record.errorCode.length > 0
      ? record.errorCode
      : undefined;
  const message =
    details.join("; ") ||
    error ||
    code ||
    `La petición falló con estado ${response.status}`;

  return new ApiError({
    status,
    message,
    code,
    error,
    details,
    raw: body,
  });
}

export function createNetworkError(error: unknown): ApiError {
  const message =
    error instanceof Error ? error.message : "No se pudo conectar con la API";

  return new ApiError({
    status: 0,
    message,
    code: "NETWORK_ERROR",
    raw: error,
  });
}
