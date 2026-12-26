import type { ApiErrorBody, ApiErrorCode } from "@calendary/shared";

/** API codes plus the one only the browser can produce. */
export type RequestErrorCode = ApiErrorCode | "network";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: RequestErrorCode,
    readonly retryAfterSeconds?: number,
  ) {
    super(code);
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(typeof init?.body === "string" && { "Content-Type": "application/json" }),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiRequestError(0, "network");
  }

  // Deletions, and form submissions the API dropped because of the honeypot.
  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as (T & Partial<ApiErrorBody>) | null;
  if (!response.ok) {
    const error = (body as ApiErrorBody | null)?.error;
    throw new ApiRequestError(
      response.status,
      error?.code ?? "internal_error",
      error?.retryAfterSeconds,
    );
  }
  if (body === null) throw new ApiRequestError(response.status, "internal_error");
  return body;
}

export const withAuth = (token: string): HeadersInit => ({ Authorization: `Bearer ${token}` });
