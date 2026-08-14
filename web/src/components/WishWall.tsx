import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import type { WishDto } from "../../../shared/types";
import { api } from "../lib/api";
import { formatApiError } from "../lib/errors";

export function WishWall({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [wishes, setWishes] = useState<WishDto[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api.listWishes(slug).then(({ wishes: list }) => setWishes(list));
  }, [slug]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { wish } = await api.postWish(slug, { name, message });
      setWishes((current) => [wish, ...current]);
      setMessage("");
    } catch (err) {
      setError(formatApiError(t, err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section" id="wishes">
      <div className="container">
        <h2>{t("wishes.title")}</h2>
        {error && <div className="notice notice--error">{error}</div>}

        <form className="card form-inline" onSubmit={(e) => void submit(e)}>
          <label className="field">
            <span className="field__label">{t("wishes.name")}</span>
            <input
              className="field__input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={60}
            />
          </label>
          <label className="field field--grow">
            <span className="field__label">{t("wishes.message")}</span>
            <textarea
              className="field__input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              maxLength={400}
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
          <button
            className="btn btn--primary"
            type="submit"
            disabled={submitting || !name.trim() || !message.trim()}
          >
            {submitting ? t("wishes.submitting") : t("wishes.submit")}
          </button>
        </form>

        {wishes.length === 0 ? (
          <p className="empty-state">{t("wishes.empty")}</p>
        ) : (
          <ul className="wish-list">
            {wishes.map((wish) => (
              <li key={wish.id} className="card wish">
                <p className="wish__message">{wish.message}</p>
                <p className="wish__name">— {wish.name}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
