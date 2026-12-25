import { useTranslation } from "react-i18next";
import { useCountdown } from "../hooks/useCountdown";
import { Confetti } from "./Confetti";

interface CountdownProps {
  startsAt: string;
  /** Must be a stable reference: a new array restarts the animation. */
  confettiColors: string[];
}

export function Countdown({ startsAt, confettiColors }: CountdownProps) {
  const { t } = useTranslation();
  const { days, hours, minutes, seconds, isLive } = useCountdown(startsAt);

  if (isLive) {
    return (
      <div className="countdown countdown--live">
        <Confetti colors={confettiColors} />
        <p className="countdown__live-text">{t("countdown.live")}</p>
      </div>
    );
  }

  const units = [
    { value: days, label: t("countdown.days") },
    { value: hours, label: t("countdown.hours") },
    { value: minutes, label: t("countdown.minutes") },
    { value: seconds, label: t("countdown.seconds") },
  ];

  return (
    <div className="countdown">
      <p className="eyebrow">{t("countdown.heading")}</p>
      <div className="countdown__grid">
        {units.map((unit) => (
          <div key={unit.label} className="countdown__unit">
            <span className="countdown__value">{String(unit.value).padStart(2, "0")}</span>
            <span className="countdown__label">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
