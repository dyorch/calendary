import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SONG_LIMITS, songSchema } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { useSuggestSong } from "../hooks/useSuggestSong";
import { useTrackPreview } from "../hooks/useTrackPreview";
import { SongArt } from "./SongArt";

// Which fields are asked for depends on where the song comes from.
const linkSchema = songSchema.superRefine((song, ctx) => {
  if (song.spotifyUrl) return;
  ctx.addIssue({ code: "too_small", origin: "string", minimum: 1, inclusive: true, path: ["spotifyUrl"] });
});

const SPOTIFY_SEARCH = "https://open.spotify.com/search";

export function SongForm({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [isByHand, setByHand] = useState(false);
  const suggestSong = useSuggestSong(slug);
  const { register, handleSubmit, reset, control, formState } = useForm({
    resolver: zodResolver(isByHand ? songSchema : linkSchema),
    defaultValues: { spotifyUrl: "", title: "", artist: "", suggestedBy: "" },
  });
  const { errors } = formState;
  const link = useWatch({ control, name: "spotifyUrl" }) ?? "";
  const preview = useTrackPreview(link);

  const submit = handleSubmit((values) =>
    suggestSong.mutate(values, {
      // The name stays, in case the same guest adds another one.
      onSuccess: () => reset({ spotifyUrl: "", title: "", artist: "", suggestedBy: values.suggestedBy ?? "" }),
    }),
  );
  const switchMode = () => {
    setByHand(!isByHand);
    suggestSong.reset();
    reset(undefined, { keepValues: false });
  };

  return (
    <form className="form song-form" onSubmit={(e) => void submit(e)} noValidate>
      <h3 className="song-form__title">{t("songs.addTitle")}</h3>
      {suggestSong.isError && <ErrorNotice error={suggestSong.error} />}

      {isByHand ? (
        <>
          <TextField
            label={t("songs.songTitle")}
            error={errors.title}
            maxLength={SONG_LIMITS.title}
            {...register("title")}
          />
          <TextField
            label={t("songs.artist")}
            optional
            error={errors.artist}
            maxLength={SONG_LIMITS.artist}
            {...register("artist")}
          />
        </>
      ) : (
        <>
          <p>
            {t("songs.linkHelp")}{" "}
            <a className="text-link" href={SPOTIFY_SEARCH} target="_blank" rel="noreferrer">
              {t("songs.searchSpotify")}
            </a>
          </p>
          <TextField
            label={t("songs.link")}
            error={errors.spotifyUrl}
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://open.spotify.com/track/…"
            maxLength={SONG_LIMITS.spotifyUrl}
            {...register("spotifyUrl")}
          />
          {preview.data && (
            <p className="song-preview" role="status">
              <SongArt imageUrl={preview.data.imageUrl} />
              <strong>{preview.data.title}</strong>
            </p>
          )}
        </>
      )}

      <TextField
        label={t("songs.suggestedBy")}
        optional
        error={errors.suggestedBy}
        maxLength={SONG_LIMITS.suggestedBy}
        {...register("suggestedBy")}
      />
      <HoneypotField {...register("website")} />
      <div className="form__actions">
        <button className="btn btn--primary" type="submit" disabled={suggestSong.isPending}>
          {suggestSong.isPending ? t("songs.submitting") : t("songs.submit")}
        </button>
        <button className="btn btn--quiet" type="button" onClick={switchMode}>
          {isByHand ? t("songs.useLink") : t("songs.writeByHand")}
        </button>
      </div>
    </form>
  );
}
