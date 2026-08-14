import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import type { RsvpDto, RsvpSummaryDto } from "../../../shared/types";
import { api } from "../lib/api";
import { formatApiError } from "../lib/errors";

export function RsvpSection({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(0);
  const [message, setMessage] = useState("");
  const [existing, setExisting] = useState<RsvpDto | null>(null);
  const [summary, setSummary] = useState<RsvpSummaryDto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api.myRsvp(slug).then(({ rsvp }) => {
      if (!rsvp) return;
      setExisting(rsvp);
      setName(rsvp.name);
      setAttending(rsvp.attending);
      setGuests(rsvp.guests);
      setMessage(rsvp.message ?? "");
    });
    void api.rsvpSummary(slug).then(({ summary: s }) => setSummary(s));
  }, [slug]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.submitRsvp(slug, {
        name,
        attending,
        guests: attending ? guests : 0,
        message: message || undefined,
      });
      setExisting(result.rsvp);
      setSummary(result.summary);
      setSaved(true);
    } catch (err) {
      setError(formatApiError(t, err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section" id="rsvp">
      <div className="container">
        <h2>{t("rsvp.title")}</h2>
        {summary && summary.attendingCount > 0 && (
          <p className="rsvp-summary">
            {t("rsvp.attendingCount", { count: summary.attendingCount })}
            {summary.totalGuests > 0 && (
              <> · {t("rsvp.plusGuests", { count: summary.totalGuests })}</>
            )}
          </p>
        )}

        {saved && existing && (
          <div className="notice">
            {existing.attending
              ? t("rsvp.thanksYes", { name: existing.name })
              : t("rsvp.thanksNo", { name: existing.name })}
          </div>
        )}
        {error && <div className="notice notice--error">{error}</div>}

        <form className="card form-grid" onSubmit={(e) => void submit(e)}>
          <label className="field">
            <span className="field__label">{t("rsvp.name")}</span>
            <input
              className="field__input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={60}
            />
          </label>

          <fieldset className="field field--choices">
            <legend className="field__label">{t("rsvp.attending")}</legend>
            <label className="choice">
              <input
                type="radio"
                name="attending"
                checked={attending}
                onChange={() => setAttending(true)}
              />
              <span>{t("rsvp.attendingYes")}</span>
            </label>
            <label className="choice">
              <input
                type="radio"
                name="attending"
                checked={!attending}
                onChange={() => setAttending(false)}
              />
              <span>{t("rsvp.attendingNo")}</span>
            </label>
          </fieldset>

          {attending && (
            <label className="field">
              <span className="field__label">{t("rsvp.guests")}</span>
              <select
                className="field__input"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="field">
            <span className="field__label">
              {t("rsvp.message")} <span className="field__hint">({t("eventForm.optional")})</span>
            </span>
            <textarea
              className="field__input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={300}
            />
          </label>

          <input
            className="hp-field"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <button className="btn btn--primary" type="submit" disabled={submitting || !name.trim()}>
            {submitting ? t("rsvp.submitting") : existing ? t("rsvp.update") : t("rsvp.submit")}
          </button>
        </form>
      </div>
    </section>
  );
}
