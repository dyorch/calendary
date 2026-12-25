import type { ApiErrorCode } from "@calendary/shared";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly retryAfterSeconds?: number;
  readonly fields?: string[];

  constructor(
    status: number,
    code: ApiErrorCode,
    extras: { retryAfterSeconds?: number; fields?: string[] } = {},
  ) {
    super(code);
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = extras.retryAfterSeconds;
    this.fields = extras.fields;
  }
}

export const notFound = (code: ApiErrorCode = "not_found") => new ApiError(404, code);
export const unauthorized = () => new ApiError(401, "invalid_manage_token");
export const rateLimited = (retryAfterSeconds: number) =>
  new ApiError(429, "rate_limited", { retryAfterSeconds });
