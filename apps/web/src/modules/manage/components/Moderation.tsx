import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { EVENT_TYPE_CONFIG } from "@calendary/shared";
import { useEvent } from "@/modules/events";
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
  if (items.length === 0) return <p className="empty-state">{t("manage.moderationEmpty")}</p>;

  return (
    <ul className="manage-list">
      {items.map((item) => (
        <li key={item.id} className="card manage-row">
          <span className="manage-row__message">{children(item)}</span>
          <button
            className="btn btn--small"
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

export function Moderation({ slug, token }: { slug: string; token: string }) {
  const { t } = useTranslation();
  const { data: event } = useEvent(slug);
  const hasPlaylist = event !== undefined && EVENT_TYPE_CONFIG[event.type].playlist;

  const wishes = useWishes(slug);
  const songs = useSongs(slug, { enabled: hasPlaylist });
  const removeWish = useRemoveWish(slug, token);
  const removeSong = useRemoveSong(slug, token);
  const error = removeWish.error ?? removeSong.error;

  return (
    <section className="section">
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
            {(wish) => `${wish.message} — ${wish.name}`}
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
                {(song) => (song.artist ? `${song.title} — ${song.artist}` : song.title)}
              </ModerationList>
            )}
          </QueryState>
        </>
      )}
    </section>
  );
}
