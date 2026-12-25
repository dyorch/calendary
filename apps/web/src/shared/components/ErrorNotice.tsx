import { useTranslation } from "react-i18next";
import { formatApiError } from "../lib/format-api-error";

interface ErrorNoticeProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorNotice({ error, onRetry }: ErrorNoticeProps) {
  const { t } = useTranslation();
  return (
    <div className="notice notice--error" role="alert">
      <p>{formatApiError(t, error)}</p>
      {onRetry && (
        <button className="btn btn--small" type="button" onClick={onRetry}>
          {t("common.retry")}
        </button>
      )}
    </div>
  );
}
