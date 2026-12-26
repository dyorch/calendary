import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { WishDto } from "@calendary/shared";
import { QueryState } from "@/shared/components/QueryState";
import { useWishes } from "../hooks/useWishes";
import { WishForm } from "./WishForm";

/** The rest wait behind a button, so the page does not grow without end. */
const FIRST_WISHES = 6;

function WishNotes({ wishes }: { wishes: WishDto[] }) {
  const { t } = useTranslation();
  const [isExpanded, setExpanded] = useState(false);
  if (wishes.length === 0) return <p>{t("wishes.empty")}</p>;

  const isLong = wishes.length > FIRST_WISHES;
  const visible = isExpanded ? wishes : wishes.slice(0, FIRST_WISHES);
  return (
    <>
      <ul className="notes">
        {visible.map((wish) => (
          <li key={wish.id} className="note">
            <p className="note__message">{wish.message}</p>
            <p className="note__author">{wish.name}</p>
          </li>
        ))}
      </ul>
      {isLong && !isExpanded && (
        <button className="btn btn--quiet" type="button" onClick={() => setExpanded(true)}>
          {t("wishes.showAll", { count: wishes.length })}
        </button>
      )}
    </>
  );
}

interface WishWallProps {
  slug: string;
  /** Depends on what is being celebrated, so the page decides it. */
  title: string;
}

export function WishWall({ slug, title }: WishWallProps) {
  const query = useWishes(slug);

  return (
    <section className="block block--soft wall" id="wishes">
      <h2 className="block__title">{title}</h2>
      <QueryState query={query}>{(wishes) => <WishNotes wishes={wishes} />}</QueryState>
      <WishForm slug={slug} />
    </section>
  );
}
