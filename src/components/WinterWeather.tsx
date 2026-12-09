import { useEffect, useRef } from "react";

type Crystal = {
  x: number;
  y: number;
  angle: number;
  length: number;
  delay: number;
};

type WinterWeatherProps = {
  entrance: boolean;
  snowfall: number;
  compact: boolean;
  onEntranceEnd: () => void;
};

const entranceDuration = 1750;
const frameInterval = 1000 / 30;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function makeCrystals(width: number, height: number, compact: boolean): Crystal[] {
  const length = Math.min(width * .27, height * .24, 195);
  const edges = [
    { x: 0, y: 0, angle: .67 },
    { x: width, y: 0, angle: 2.48 },
    { x: width, y: height, angle: 3.8 },
    { x: 0, y: height, angle: 5.63 },
  ];
  const crystals = edges.flatMap(({ x, y, angle }) =>
    Array.from({ length: compact ? 3 : 5 }, (_, index) => ({
      x,
      y,
      angle: angle + (index - (compact ? 1 : 2)) * .29,
      length: length * (1 - (index % 2) * .28),
      delay: index * .065,
    })),
  );
  const core = document.querySelector(".system-core")?.getBoundingClientRect();
  if (!core || core.bottom < 0 || core.top > height) return crystals;

  const radius = core.width / 2;
  for (let index = 0; index < 9; index++) {
    const angle = index * Math.PI * 2 / 9 + .24;
    crystals.push({
      x: core.left + radius + Math.cos(angle) * radius * .92,
      y: core.top + core.height / 2 + Math.sin(angle) * radius * .92,
      angle,
      length: radius * (.37 + (index % 3) * .12),
      delay: .1 + index * .028,
    });
  }
  return crystals;
}

function drawFrost(context: CanvasRenderingContext2D, crystals: Crystal[], elapsed: number, compact: boolean) {
  const retreat = clamp((elapsed - 930) / (entranceDuration - 930));
  context.strokeStyle = "#d9f4ff";
  context.lineCap = "round";
  for (const crystal of crystals) {
    const growth = clamp(elapsed / 720 - crystal.delay);
    const length = crystal.length;
    context.save();
    context.globalAlpha = (.24 + growth * .45) * (1 - retreat) ** 2;
    context.translate(crystal.x, crystal.y);
    context.rotate(crystal.angle);
    context.translate(-length * retreat * retreat * .4, 0);
    context.rotate(retreat * .32);
    context.lineWidth = 1.1;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(length * growth, 0);
    context.stroke();

    context.lineWidth = .75;
    context.beginPath();
    for (let index = 1; index <= 6; index++) {
      const point = index / 8;
      const branch = (1 - point) * length * .34 * clamp((growth - point) * 4);
      if (!branch) continue;
      for (const side of [-1, 1]) {
        const x = length * point;
        const y = branch * side;
        context.moveTo(x, 0);
        context.lineTo(x + branch * .72, y);
        if (!compact) {
          context.moveTo(x + branch * .34, y * .47);
          context.lineTo(x + branch * .74, y * .64);
        }
      }
    }
    context.stroke();
    if (retreat > 0) {
      const tip = length * (.7 + retreat * .65);
      context.globalAlpha = .45 * Math.sin(retreat * Math.PI);
      context.beginPath();
      context.moveTo(tip, -retreat * 9);
      context.lineTo(tip + 5, -retreat * 9 - 2);
      context.moveTo(tip - 8, retreat * 12);
      context.lineTo(tip - 4, retreat * 12 + 3);
      context.stroke();
    }
    context.restore();
  }
}

export default function WinterWeather({ entrance, snowfall, compact, onEntranceEnd }: WinterWeatherProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const weatherRef = useRef({ snowfall, compact });

  useEffect(() => {
    weatherRef.current = { snowfall, compact };
  }, [snowfall, compact]);

  useEffect(() => {
    const element = canvasRef.current;
    const drawingContext = element?.getContext("2d");
    if (!element || !drawingContext) {
      if (entrance) onEntranceEnd();
      return;
    }
    const canvas = element;
    const context = drawingContext;

    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let crystals: Crystal[] = [];
    const flakes = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      size: .8 + Math.random() * 1.7,
    }));

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (!previous) previous = now - frameInterval;
      if (now - previous < frameInterval - 1) return;
      elapsed += Math.min(now - previous, 80);
      previous = now;
      const { snowfall, compact } = weatherRef.current;
      context.clearRect(0, 0, width, height);
      if (entrance) {
        if (elapsed >= entranceDuration) onEntranceEnd();
        else drawFrost(context, crystals, elapsed, compact);
        return;
      }

      const count = Math.ceil(snowfall / 100 * (compact ? 22 : 44));
      for (let index = 0; index < count; index++) {
        const flake = flakes[index];
        const x = flake.x * width + Math.sin(elapsed * .0007 + flake.phase) * 21;
        const y = ((flake.y * (height + 12) + elapsed * (.016 + flake.size * .01)) % (height + 12)) - 6;
        context.beginPath();
        context.arc(x, y, flake.size, 0, Math.PI * 2);
        context.fillStyle = `rgba(236,249,255,${.22 + flake.size * .1})`;
        context.strokeStyle = "rgba(63,110,154,.25)";
        context.lineWidth = .65;
        context.fill();
        context.stroke();
      }
    }

    function resize() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, weatherRef.current.compact ? 1 : 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (entrance) crystals = makeCrystals(width, height, weatherRef.current.compact);
    }

    function syncVisibility() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }

    resize();
    syncVisibility();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [entrance, onEntranceEnd]);

  return <canvas ref={canvasRef} className="winter-weather" aria-hidden="true" />;
}
