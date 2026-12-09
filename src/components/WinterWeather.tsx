import { useEffect, useRef } from "react";

type Crystal = {
  x: number;
  y: number;
  angle: number;
  length: number;
  delay: number;
};

type IceShard = {
  path: Path2D;
  x: number;
  y: number;
  angle: number;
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

function makeCrystals(width: number, height: number, compact: boolean, core?: DOMRect): Crystal[] {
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
  if (!core) return crystals;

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

function makeIceShards(radius: number, count: number): IceShard[] {
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index + .28 * Math.sin(index * 2.4)) * Math.PI * 2 / count;
    const outerRadius = radius * (1.28 + .12 * Math.cos(index * 2.4));
    return {
      outer: [Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius] as const,
      inner: [
        Math.cos(angle + .1) * radius * (.97 + .025 * Math.sin(index * 2.1)),
        Math.sin(angle + .1) * radius * (.97 + .025 * Math.sin(index * 2.1)),
      ] as const,
    };
  });

  return points.map((start, index) => {
    const end = points[(index + 1) % count];
    const angle = (index + .5) * Math.PI * 2 / count;
    const x = Math.cos(angle) * radius * 1.12;
    const y = Math.sin(angle) * radius * 1.12;
    const path = new Path2D();
    path.moveTo(start.inner[0] - x, start.inner[1] - y);
    path.lineTo(start.outer[0] - x, start.outer[1] - y);
    path.lineTo(end.outer[0] - x, end.outer[1] - y);
    path.lineTo(end.inner[0] - x, end.inner[1] - y);
    path.closePath();
    return { path, x, y, angle };
  });
}

function drawIceBreak(context: CanvasRenderingContext2D, shards: IceShard[], elapsed: number) {
  const fracture = clamp((elapsed - 710) / 280);
  if (!fracture) return;

  shards.forEach(({ path, x, y, angle }, index) => {
    const progress = clamp((elapsed - 990 - index % 3 * 28) / (entranceDuration - 990));
    const release = 1 - (1 - progress) ** 2;
    const distance = release * (46 + index % 4 * 8);
    context.save();
    context.translate(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance + progress ** 2 * 44);
    context.rotate(release * (index % 2 ? .72 : -.53));
    context.globalAlpha = fracture * (1 - progress) ** 1.35;
    context.fillStyle = index % 2 ? "#a8d9ff38" : "#daf4ff48";
    context.strokeStyle = "#d4eeffd1";
    context.lineWidth = 1.05;
    context.fill(path);
    context.stroke(path);
    context.restore();
  });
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
    let ice: { x: number; y: number; shards: IceShard[] } | undefined;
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
        if (elapsed >= entranceDuration) {
          onEntranceEnd();
          return;
        }
        drawFrost(context, crystals, elapsed, compact);
        if (ice) {
          context.save();
          context.translate(ice.x, ice.y - window.scrollY);
          drawIceBreak(context, ice.shards, elapsed);
          context.restore();
        }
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
      if (entrance) {
        const { compact } = weatherRef.current;
        const bounds = document.querySelector(".system-core")?.getBoundingClientRect();
        const core = bounds && bounds.bottom > 0 && bounds.top < height ? bounds : undefined;
        crystals = makeCrystals(width, height, compact, core);
        ice = core && {
          x: core.left + core.width / 2,
          y: core.top + core.height / 2 + window.scrollY,
          shards: makeIceShards(core.width / 2, compact ? 10 : 16),
        };
      }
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
