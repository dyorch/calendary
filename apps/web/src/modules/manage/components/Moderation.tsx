import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { EVENT_TYPE_CONFIG, type EventDto } from "@calendary/shared";
import { useRemoveSong, useSongs } from "@/modules/playlist";
import { useRemoveWish, useWishes } from "@/modules/wishes";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { QueryState } from "@/shared/components/QueryState";

interface ModerationListProps<T> {
  items: T[];
  isRemoving: (id: number) => boolean;
  onRemove: (id: number) => void;
  children: (item: T) => ReactNode;
}

function ModerationList<T extends { id: number }>({
  items,
  isRemoving,
  onRemove,
  children,
}: ModerationListProps<T>) {
  const { t } = useTranslation();
  if (items.length === 0) return <p>{t("manage.moderationEmpty")}</p>;

  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.id} className="row">
          <div className="row__text">{children(item)}</div>
          <button
            className="btn btn--outline"
            type="button"
            disabled={isRemoving(item.id)}
            onClick={() => onRemove(item.id)}
          >
            {t("manage.delete")}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Moderation({ event, token }: { event: EventDto; token: string }) {
  const { t } = useTranslation();
  const { slug } = event;
  const hasPlaylist = EVENT_TYPE_CONFIG[event.type].playlist;

  const wishes = useWishes(slug);
  const songs = useSongs(slug, { enabled: hasPlaylist });
  const removeWish = useRemoveWish(slug, token);
  const removeSong = useRemoveSong(slug, token);
  const error = removeWish.error ?? removeSong.error;

  return (
    <section className="manage-section">
      <h2>{t("manage.moderationTitle")}</h2>
      {error && <ErrorNotice error={error} />}

      <h3>{t("manage.moderationWishes")}</h3>
      <QueryState query={wishes}>
        {(items) => (
          <ModerationList
            items={items}
            isRemoving={(id) => removeWish.isPending && removeWish.variables === id}
            onRemove={(id) => removeWish.mutate(id)}
          >
            {(wish) => (
              <>
                <strong>{wish.name}</strong>
                <span>{wish.message}</span>
              </>
            )}
          </ModerationList>
        )}
      </QueryState>

      {hasPlaylist && (
        <>
          <h3>{t("manage.moderationSongs")}</h3>
          <QueryState query={songs}>
            {(items) => (
              <ModerationList
                items={items}
                isRemoving={(id) => removeSong.isPending && removeSong.variables === id}
                onRemove={(id) => removeSong.mutate(id)}
              >
                {(song) => (
                  <>
                    <strong>{song.title}</strong>
                    {song.artist && <span>{song.artist}</span>}
                  </>
                )}
              </ModerationList>
            )}
          </QueryState>
        </>
      )}
    </section>
  );
}
