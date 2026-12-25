import type { TFunction } from "i18next";
import { ApiRequestError } from "./http";

/** Maps an API error to a localized message via its stable error code. */
export function formatApiError(t: TFunction, error: unknown): string {
  if (!(error instanceof ApiRequestError)) return t("errors.internal_error");

  if (error.code === "rate_limited") {
    const seconds = error.retryAfterSeconds ?? 60;
    const wait =
      seconds >= 3_600
        ? t("errors.waitHours", { count: Math.ceil(seconds / 3_600) })
        : t("errors.waitMinutes", { count: Math.max(1, Math.ceil(seconds / 60)) });
    return t("errors.rate_limited", { wait });
  }

  const key = `errors.${error.code}`;
  return t([key, "errors.internal_error"]);
}
