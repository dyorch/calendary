import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { countdownTo } from "../lib/countdown";
import { Confetti } from "./Confetti";

interface CountdownProps {
  startsAt: string;
  /** Must be a stable reference: a new array restarts the animation. */
  confettiColors: string[];
}

export function Countdown({ startsAt, confettiColors }: CountdownProps) {
  const { t } = useTranslation();
  const [parts, setParts] = useState(() => countdownTo(startsAt));
  const wasLiveOnMount = useMemo(() => countdownTo(startsAt).isLive, [startsAt]);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const next = countdownTo(startsAt);
      setParts(next);
      if (next.isLive) window.clearInterval(interval);
    }, 1_000);
    return () => window.clearInterval(interval);
  }, [startsAt]);

  useEffect(() => {
    // Fire once: either the page is opened while live, or the clock hits zero.
    if (parts.isLive && !celebrate) setCelebrate(true);
  }, [parts.isLive, celebrate]);

  if (parts.isLive) {
    return (
      <div className="countdown countdown--live">
        {(celebrate || wasLiveOnMount) && <Confetti colors={confettiColors} />}
        <p className="countdown__live-text">{t("countdown.live")}</p>
      </div>
    );
  }

  const units = [
    { value: parts.days, label: t("countdown.days") },
    { value: parts.hours, label: t("countdown.hours") },
    { value: parts.minutes, label: t("countdown.minutes") },
    { value: parts.seconds, label: t("countdown.seconds") },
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
