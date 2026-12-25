import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { EVENT_TYPES, type CreateEventResult, type EventType } from "@calendary/shared";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { formatApiError } from "@/shared/lib/format-api-error";
import { eventsApi } from "../events.api";

export function CreateEventForm() {
  const { t } = useTranslation();
  const [type, setType] = useState<EventType | "">("");
  const [title, setTitle] = useState("");
  const [hostName, setHostName] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [venue, setVenue] = useState("");
  const [address, setAddress] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [dressCode, setDressCode] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateEventResult | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!type) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await eventsApi.create({
        type,
        title,
        hostName,
        // datetime-local values are in the viewer's timezone; store as UTC ISO.
        startsAt: new Date(startsAt).toISOString(),
        venue: venue || undefined,
        address: address || undefined,
        mapsUrl: mapsUrl || undefined,
        dressCode: dressCode || undefined,
        description: description || undefined,
      });
      setResult(created);
    } catch (err) {
      setError(formatApiError(t, err));
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const managePath = `/e/${result.event.slug}/manage#${result.manageToken}`;
    const manageUrl = `${window.location.origin}${managePath}`;
    return (
      <div className="card created-panel">
        <h3>{t("created.title")}</h3>
        <p>{t("created.intro")}</p>
        <p className="created-panel__link">
          <code>{manageUrl}</code>
        </p>
        <div className="created-panel__actions">
          <button
            className="btn"
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(manageUrl).then(() => setCopied(true));
            }}
          >
            {copied ? t("created.copied") : t("created.copy")}
          </button>
          <Link className="btn btn--primary" to={`/e/${result.event.slug}`}>
            {t("created.goToEvent")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="card form-grid" onSubmit={(e) => void submit(e)}>
      {error && <div className="notice notice--error">{error}</div>}

      <label className="field">
        <span className="field__label">{t("eventForm.type")}</span>
        <select
          className="field__input"
          value={type}
          onChange={(e) => setType(e.target.value as EventType)}
          required
        >
          <option value="" disabled>
            {t("eventForm.typePlaceholder")}
          </option>
          {EVENT_TYPES.map((option) => (
            <option key={option} value={option}>
              {t(`eventTypes.${option}.label`)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">{t("eventForm.title")}</span>
        <input
          className="field__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t(`eventTypes.${type || "general"}.titlePlaceholder`)}
          required
          maxLength={80}
        />
      </label>

      <label className="field">
        <span className="field__label">{t("eventForm.hostName")}</span>
        <input
          className="field__input"
          value={hostName}
          onChange={(e) => setHostName(e.target.value)}
          required
          maxLength={60}
        />
      </label>

      <label className="field">
        <span className="field__label">{t("eventForm.startsAt")}</span>
        <input
          className="field__input"
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          required
        />
        <span className="field__hint">{t("eventForm.startsAtHint")}</span>
      </label>

      <label className="field">
        <span className="field__label">
          {t("eventForm.venue")} <span className="field__hint">({t("eventForm.optional")})</span>
        </span>
        <input
          className="field__input"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          maxLength={80}
        />
      </label>

      <label className="field">
        <span className="field__label">
          {t("eventForm.address")} <span className="field__hint">({t("eventForm.optional")})</span>
        </span>
        <input
          className="field__input"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={160}
        />
      </label>

      <label className="field">
        <span className="field__label">
          {t("eventForm.mapsUrl")} <span className="field__hint">({t("eventForm.optional")})</span>
        </span>
        <input
          className="field__input"
          type="url"
          value={mapsUrl}
          onChange={(e) => setMapsUrl(e.target.value)}
          maxLength={300}
        />
      </label>

      <label className="field">
        <span className="field__label">
          {t("eventForm.dressCode")} <span className="field__hint">({t("eventForm.optional")})</span>
        </span>
        <input
          className="field__input"
          value={dressCode}
          onChange={(e) => setDressCode(e.target.value)}
          maxLength={40}
        />
      </label>

      <label className="field">
        <span className="field__label">
          {t("eventForm.description")}{" "}
          <span className="field__hint">({t("eventForm.optional")})</span>
        </span>
        <textarea
          className="field__input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={600}
        />
      </label>

      <HoneypotField />

      <button
        className="btn btn--primary"
        type="submit"
        disabled={submitting || !type || !title.trim() || !hostName.trim() || !startsAt}
      >
        {submitting ? t("eventForm.submitting") : t("eventForm.submit")}
      </button>
    </form>
  );
}
