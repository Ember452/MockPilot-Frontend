import { useEffect, useRef, useCallback } from "react";

/**
 * Smooth colorful cursor trail + water-wave ripple.
 *
 * Design goals (vs. the old multi-layer version):
 * - One flowing line, not stacked particles/glow/burst clutter
 * - Dynamic color: hue cycles over time + shifts along the trail
 * - Glow via `globalCompositeOperation = "lighter"` (cheap, vivid)
 *   instead of `shadowBlur` (expensive, muddy)
 * - Click → multi-ring colored water-wave ripple
 * - Respects `prefers-reduced-motion`
 */

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  hue: number;
  speed: number;
}

const MAX_TRAIL_POINTS = 64;
const TRAIL_MAX_AGE = 34;

export default function MouseEffects() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const mouseRef = useRef({ x: -999, y: -999 });
  const hueRef = useRef(200); // start in the blue range, matches the app
  const rafRef = useRef(0);

  const spawnRipple = useCallback((x: number, y: number) => {
    const baseHue = hueRef.current;
    // 3 concentric rings: different hues + radii + speeds → water-wave feel
    ripplesRef.current.push(
      {
        x,
        y,
        radius: 0,
        maxRadius: 72,
        opacity: 0.9,
        hue: baseHue,
        speed: 0.1,
      },
      {
        x,
        y,
        radius: 0,
        maxRadius: 104,
        opacity: 0.7,
        hue: (baseHue + 45) % 360,
        speed: 0.08,
      },
      {
        x,
        y,
        radius: 0,
        maxRadius: 138,
        opacity: 0.5,
        hue: (baseHue + 90) % 360,
        speed: 0.065,
      },
    );
  }, []);

  useEffect(() => {
    // Skip entirely when the user prefers reduced motion
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      const trail = trailRef.current;
      trail.push({ x: e.clientX, y: e.clientY, age: 0 });
      if (trail.length > MAX_TRAIL_POINTS) trail.shift();
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleClick = (e: MouseEvent) => {
      spawnRipple(e.clientX, e.clientY);
    };
    window.addEventListener("click", handleClick, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // 'lighter' = overlapping colors add up → glowing color band,
      // far cheaper and cleaner than per-segment shadowBlur.
      ctx.globalCompositeOperation = "lighter";

      // Global hue cycles slowly → the whole palette drifts over time
      hueRef.current = (hueRef.current + 0.6) % 360;
      const baseHue = hueRef.current;

      // --- Trail: one flowing colored line (glow + core per segment) ---
      const trail = trailRef.current;
      if (trail.length > 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const progress = i / trail.length; // 0 (tail) → 1 (head)
          const ageAlpha = 1 - p1.age / TRAIL_MAX_AGE;
          const alpha = progress * 0.85 * ageAlpha;
          if (alpha <= 0.01) continue;

          const hue = (baseHue + i * 4) % 360; // color shifts along the line
          const lineWidth = 1.5 + progress * 2.2; // even, line-like

          // Glow layer: subtle bloom (kept thin so it reads as a line)
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `hsla(${hue}, 90%, 62%, ${alpha * 0.18})`;
          ctx.lineWidth = lineWidth + 1.8;
          ctx.stroke();

          // Core layer: the line itself
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `hsla(${hue}, 95%, 72%, ${alpha})`;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
        // Age trail points so the tail fades out
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].age++;
          if (trail[i].age > TRAIL_MAX_AGE) trail.splice(i, 1);
        }
      }

      // --- Ripples: colored water-wave on click ---
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * r.speed;
        r.opacity *= 0.955;
        if (r.opacity < 0.01 || r.radius >= r.maxRadius * 0.96) {
          ripples.splice(i, 1);
          continue;
        }
        const lineWidth = Math.max(0.5, 3 * (1 - r.radius / r.maxRadius));
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${r.hue}, 90%, 65%, ${r.opacity})`;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
    };
  }, [spawnRipple]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9999]"
      aria-hidden="true"
    />
  );
}
