import { useTranslation } from "react-i18next";
import { EVENT_VISIBILITIES, type EventDto } from "@calendary/shared";
import { useEventSettings } from "@/modules/events";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { PhotoButton } from "@/shared/components/PhotoButton";
import { RadioTiles } from "@/shared/components/RadioTiles";
import { UnreadablePhotoError } from "@/shared/lib/shrink-photo";

export function EventSettings({ event, token }: { event: EventDto; token: string }) {
  const { t } = useTranslation();
  const { setVisibility, uploadCover, removeCover } = useEventSettings(event.slug, token);
  const isBusy = uploadCover.isPending || removeCover.isPending;
  const error = setVisibility.error ?? uploadCover.error ?? removeCover.error;

  return (
    <section className="manage-section">
      <h2 id="settings-title">{t("manage.settingsTitle")}</h2>
      {error instanceof UnreadablePhotoError ? (
        <p className="notice notice--error" role="alert">
          {t("create.photoUnreadable")}
        </p>
      ) : (
        error && <ErrorNotice error={error} />
      )}

      <h3 id="visibility-title">{t("manage.visibilityTitle")}</h3>
      <RadioTiles
        labelledBy="visibility-title"
        name="event-visibility"
        className="tiles tiles--wide"
        // While it is being saved, show what was asked for.
        value={(setVisibility.isPending && setVisibility.variables) || event.visibility}
        onChange={(visibility) => setVisibility.mutate(visibility)}
        options={EVENT_VISIBILITIES.map((option) => ({
          value: option,
          className: "tile--text",
          content: (
            <>
              <strong>{t(`visibility.${option}.label`)}</strong>
              <span>{t(`visibility.${option}.description`)}</span>
            </>
          ),
        }))}
      />

      <h3>{t("manage.coverTitle")}</h3>
      {event.coverUrl && <img className="manage-cover" src={event.coverUrl} alt={t("manage.coverAlt")} />}
      <div className="form__actions">
        <PhotoButton
          label={
            uploadCover.isPending
              ? t("manage.coverUploading")
              : event.coverUrl
                ? t("create.changePhoto")
                : t("create.uploadPhoto")
          }
          disabled={isBusy}
          onPick={(file) => uploadCover.mutate(file)}
        />
        {event.coverUrl && (
          <button
            className="btn btn--outline"
            type="button"
            disabled={isBusy}
            onClick={() => removeCover.mutate()}
          >
            {t("create.useDrawing")}
          </button>
        )}
      </div>
    </section>
  );
}
