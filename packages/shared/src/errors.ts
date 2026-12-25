/** Stable machine-readable codes; the client translates them. */
export const API_ERROR_CODES = [
  "invalid_input",
  "invalid_manage_token",
  "not_found",
  "event_not_found",
  "wish_not_found",
  "song_not_found",
  "playlist_unavailable",
  "already_voted",
  "rate_limited",
  "internal_error",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    retryAfterSeconds?: number;
    fields?: string[];
  };
}
