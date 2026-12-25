import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SONG_LIMITS, songSchema } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { useSuggestSong } from "../hooks/useSuggestSong";

export function SongForm({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const suggestSong = useSuggestSong(slug);
  const { register, handleSubmit, resetField, formState } = useForm({
    resolver: zodResolver(songSchema),
    defaultValues: { title: "", artist: "", suggestedBy: "" },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    suggestSong.mutate(values, {
      // The name stays, in case the same guest suggests another one.
      onSuccess: () => {
        resetField("title");
        resetField("artist");
      },
    }),
  );

  return (
    <>
      {suggestSong.isError && <ErrorNotice error={suggestSong.error} />}
      <form className="card form-inline" onSubmit={(e) => void submit(e)} noValidate>
        <TextField
          label={t("songs.songTitle")}
          grow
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
        <TextField
          label={t("songs.suggestedBy")}
          optional
          error={errors.suggestedBy}
          maxLength={SONG_LIMITS.suggestedBy}
          {...register("suggestedBy")}
        />
        <HoneypotField {...register("website")} />
        <button className="btn btn--primary" type="submit" disabled={suggestSong.isPending}>
          {suggestSong.isPending ? t("songs.submitting") : t("songs.submit")}
        </button>
      </form>
    </>
  );
}
