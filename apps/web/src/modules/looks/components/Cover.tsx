import type { ReactNode } from "react";
import { EventTypeIcon } from "../drawings/EventTypeIcon";
import { TypePattern } from "../drawings/TypePattern";
import { BalloonsCover } from "../drawings/covers/BalloonsCover";
import { BallroomCover } from "../drawings/covers/BallroomCover";
import { CribMobileCover } from "../drawings/covers/CribMobileCover";
import { FlightCover } from "../drawings/covers/FlightCover";
import { HaciendaCover } from "../drawings/covers/HaciendaCover";
import { LemonsCover } from "../drawings/covers/LemonsCover";
import { PicnicCover } from "../drawings/covers/PicnicCover";
import type { CoverArt } from "../lib/look";
import { useLook } from "../lib/look-context";

const SCENES: Record<Exclude<CoverArt, "icon">, () => ReactNode> = {
  balloons: BalloonsCover,
  lemons: LemonsCover,
  "crib-mobile": CribMobileCover,
  flight: FlightCover,
  picnic: PicnicCover,
  hacienda: HaciendaCover,
  ballroom: BallroomCover,
};

function IconCover() {
  const { type } = useLook();
  return (
    <div className="cover__icon">
      <TypePattern type={type} className="cover__pattern" />
      <EventTypeIcon type={type} className="cover__symbol" />
    </div>
  );
}

/** The photo the creator uploaded, or the drawing of the look. Decorative. */
export function Cover({ photoUrl }: { photoUrl?: string | null | undefined }) {
  const { cover } = useLook();
  if (photoUrl) return <img className="cover__photo" src={photoUrl} alt="" />;
  if (cover === "icon") return <IconCover />;
  const Drawing = SCENES[cover];
  return <Drawing />;
}
