import { useTranslation } from "react-i18next";
import { EVENT_TYPE_CONFIG, type EventStyle, type EventType } from "@calendary/shared";
import { Cover, LookProvider, NumberArt, Ornament, useLook } from "@/modules/looks";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { countdownTo } from "../../lib/countdown";

interface PreviewContent {
  type: EventType;
  title: string;
  /** As the date field gives it; empty until it is filled. */
  startsAt: string;
  venue: string;
  photoUrl: string | null;
}

/** Shown until there is a date to count to. */
const SAMPLE_DAYS = 28;

function PreviewCard({ type, title, startsAt, venue, photoUrl }: PreviewContent) {
  const { t, i18n } = useTranslation();
  const { digits, style } = useLook();
  const language = i18n.resolvedLanguage ?? "es";
  const hasDate = Number.isFinite(Date.parse(startsAt));
  const days = hasDate ? countdownTo(startsAt).days : SAMPLE_DAYS;
  const tone = style === "elegant" ? "formal" : "friendly";

  return (
    <>
      <Ornament edge="top" />
      <div className="preview__body">
        <div className="preview__frame">
          <div className="cover">
            <Cover photoUrl={photoUrl} />
          </div>
        </div>
        <p className="preview__title">{title || t(`eventTypes.${type}.titlePlaceholder`)}</p>
        <div className="preview__when">
          <p>
            {hasDate
              ? `${formatEventDate(startsAt, language)}, ${formatEventTime(startsAt, language)}`
              : t("create.previewDate")}
          </p>
          {venue && <p>{venue}</p>}
        </div>
        <div className="preview__days">
          <NumberArt art={digits} value={String(days).padStart(2, "0")} />
          <p>{t("create.previewDays", { count: days })}</p>
        </div>
        <div className="preview__answers">
          <span>{t(`rsvp.${tone}.yes`)}</span>
          <span>{t(`rsvp.${tone}.no`)}</span>
        </div>
        {EVENT_TYPE_CONFIG[type].playlist && (
          <div className="preview__music">
            <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
              <circle cx="12" cy="12" r="12" fill="var(--main)" />
              <path d="M10 8 L16 12 L10 16Z" fill="var(--on-main)" />
            </svg>
            <span>{t("songs.playlistName")}</span>
          </div>
        )}
      </div>
    </>
  );
}

interface EventPreviewProps extends PreviewContent {
  style: EventStyle;
  color: string;
}

/** The page in small, with what has been filled in so far. */
export function EventPreview({ style, color, ...content }: EventPreviewProps) {
  const { t } = useTranslation();
  return (
    <aside className="preview" id="preview" aria-label={t("create.previewTitle")}>
      <h2 className="preview__heading">{t("create.previewTitle")}</h2>
      <div inert>
        <LookProvider type={content.type} style={style} color={color} className="preview__page">
          <PreviewCard {...content} />
        </LookProvider>
      </div>
    </aside>
  );
}
