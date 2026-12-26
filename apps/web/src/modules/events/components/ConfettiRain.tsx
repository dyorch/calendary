import { useEffect, useRef } from "react";

interface Piece {
  x: number;
  y: number;
  size: number;
  tilt: number;
  tiltSpeed: number;
  fallSpeed: number;
  drift: number;
  color: string;
}

const PIECES = 140;
const DURATION_MS = 9_000;

/** Lightweight canvas confetti; skipped entirely under prefers-reduced-motion. */
export function ConfettiRain({ colors }: { colors: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const palette = colors.length > 0 ? colors : ["#ffffff"];
    const pieces: Piece[] = Array.from({ length: PIECES }, () => ({
      x: Math.random() * canvas.width,
      y: -Math.random() * canvas.height * 0.5,
      size: 4 + Math.random() * 6,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.05 + Math.random() * 0.1,
      fallSpeed: 1.2 + Math.random() * 2.4,
      drift: -0.8 + Math.random() * 1.6,
      color: palette[Math.floor(Math.random() * palette.length)] ?? "#ffffff",
    }));

    const startedAt = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      context.clearRect(0, 0, canvas.width, canvas.height);
      const fade = Math.max(0, 1 - elapsed / DURATION_MS);
      context.globalAlpha = fade;

      for (const piece of pieces) {
        piece.y += piece.fallSpeed;
        piece.x += piece.drift + Math.sin(piece.tilt) * 0.6;
        piece.tilt += piece.tiltSpeed;
        if (piece.y > canvas.height + 20) {
          piece.y = -20;
          piece.x = Math.random() * canvas.width;
        }
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.tilt);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        context.restore();
      }

      if (elapsed < DURATION_MS) {
        frame = requestAnimationFrame(tick);
      } else {
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [colors]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
