/** Stable machine-readable codes; the client translates them. */
export const API_ERROR_CODES = [
  "invalid_input",
  "invalid_manage_token",
  "not_found",
  "event_not_found",
  "wish_not_found",
  "song_not_found",
  "song_exists",
  "playlist_unavailable",
  "track_not_found",
  "spotify_unavailable",
  "cover_not_found",
  "cover_invalid",
  "cover_too_large",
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
