import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NumberArt, PatternFill, patterns, useLook, type DigitArt } from "@/modules/looks";
import { useCountdown } from "../hooks/useCountdown";
import { ConfettiRain } from "./ConfettiRain";

const BACKDROPS: Partial<Record<DigitArt, ReactNode>> = {
  tile: (
    <PatternFill {...patterns.TILE_SIZE} className="countdown__backdrop">
      <patterns.Tile />
    </PatternFill>
  ),
  note: (
    <PatternFill width={48} height={48} className="countdown__backdrop">
      <patterns.Gingham size={48} />
    </PatternFill>
  ),
};

/** Icing that drips over the cake the candles stand on. */
function Icing() {
  return (
    <PatternFill width={120} height={46} className="countdown__icing">
      <path
        d="M0 0 H120 V14 q-6 20 -15 0 q-6 -10 -12 4 q-8 34 -20 2 q-8 -14 -16 0 q-7 18 -16 0 q-6 -12 -13 2 q-8 26 -20 -4 q-4 -8 -8 -4Z"
        fill="#FFFFFF"
      />
    </PatternFill>
  );
}

export function Countdown({ startsAt }: { startsAt: string }) {
  const { t } = useTranslation();
  const { digits, palette } = useLook();
  const { days, hours, minutes, isLive } = useCountdown(startsAt);
  // A new array would restart the animation.
  const confettiColors = useMemo(() => [palette.main, palette.accent, palette.tint], [palette]);

  if (isLive) {
    return (
      <div className="countdown countdown--live">
        <ConfettiRain colors={confettiColors} />
        <p>{t("countdown.live")}</p>
      </div>
    );
  }

  const units = [
    { value: days, label: t("countdown.days", { count: days }) },
    { value: hours, label: t("countdown.hours", { count: hours }) },
    { value: minutes, label: t("countdown.minutes", { count: minutes }) },
  ];

  return (
    <div
      className={`countdown countdown--${digits}`}
      role="timer"
      aria-label={t("countdown.remaining", {
        parts: units.map((unit) => `${unit.value} ${unit.label}`).join(", "),
      })}
    >
      {BACKDROPS[digits]}
      <div className="countdown__row" aria-hidden="true">
        {units.map((unit, i) => (
          <NumberArt
            key={i}
            art={digits}
            value={String(unit.value).padStart(2, "0")}
            caption={unit.label}
          />
        ))}
      </div>
      {digits !== "arch" && (
        <div className="countdown__base" aria-hidden="true">
          {digits === "candle" && <Icing />}
          <div className="countdown__row">
            {units.map((unit, i) => (
              <span key={i} className="countdown__label">
                {unit.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
