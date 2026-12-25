import { useTranslation } from "react-i18next";
import { QueryState } from "@/shared/components/QueryState";
import { useWishes } from "../hooks/useWishes";
import { WishForm } from "./WishForm";

interface WishWallProps {
  slug: string;
  /** Depends on what is being celebrated, so the page decides it. */
  title: string;
}

export function WishWall({ slug, title }: WishWallProps) {
  const { t } = useTranslation();
  const query = useWishes(slug);

  return (
    <section className="section" id="wishes">
      <div className="container">
        <h2>{title}</h2>
        <WishForm slug={slug} />
        <QueryState query={query}>
          {(wishes) =>
            wishes.length === 0 ? (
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
            )
          }
        </QueryState>
      </div>
    </section>
  );
}
