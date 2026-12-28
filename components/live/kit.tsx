"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { icons, type IconName } from "./icons";

/** What the two live previews share: the stage they stand on, the flowing colour, springs, icons and drags. */

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
export const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v));
export const mmss = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** drawn here: a camera on its stand, which the icon set does not have */
const webcam =
  "M10 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13zm0 1a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM10 5.25a2.75 2.75 0 1 1 0 5.5a2.75 2.75 0 1 1 0-5.5zm0 1a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5zM5.5 17.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1 0-1zM9.5 14.5h1v3h-1z";

export function Icon({ name, size = 16, filled }: { name: IconName | "webcam"; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden className="lp-icon">
      <path d={name === "webcam" ? webcam : icons[name][filled ? 1 : 0]} />
    </svg>
  );
}

// ---- the stage

type StageInfo = {
  /** width of the desk in the app's own points */
  width: number;
  /** false while the preview is scrolled out of view: nothing moves then */
  seen: boolean;
  still: boolean;
};
const StageContext = createContext<StageInfo>({ width: 1000, seen: true, still: false });
export const useStage = () => useContext(StageContext);

/**
 * The desk of the preview. The apps are drawn in their own points and the desk is scaled as a whole:
 * never narrower than `least` points, and up to `most` times larger on a wide page.
 */
export function Stage({
  least,
  full,
  most = 1,
  height,
  className,
  children,
  ...rest
}: {
  least: number;
  /** from this page width on the desk grows instead of getting more room */
  full: number;
  most?: number;
  height: number;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  const box = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [seen, setSeen] = useState(true);
  const still = useMedia("(prefers-reduced-motion: reduce)");

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setPage(el.clientWidth);
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    const view = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    view.observe(el);
    return () => {
      size.disconnect();
      view.disconnect();
    };
  }, []);

  const scale = page < least ? page / least : clamp(page / full, 1, most);
  const width = page ? page / scale : least;
  return (
    <div ref={box} className={cx("lp", still && "lp-still", !seen && "lp-asleep")} style={{ height: height * (scale || 1) }}>
      {page > 0 && (
        <StageContext.Provider value={{ width, seen, still }}>
          <div className={cx("lp-desk", className)} style={{ width, height, transform: `scale(${scale})` }} {...rest}>
            {children}
          </div>
        </StageContext.Provider>
      )}
    </div>
  );
}

function useMedia(query: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const read = () => setOn(media.matches);
    read();
    media.addEventListener("change", read);
    return () => media.removeEventListener("change", read);
  }, [query]);
  return on;
}

/** Whether the page is dark, and again whenever its theme button is used. */
export function usePageDark() {
  const [dark, setDark] = useState(false);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.dataset.theme === "dark");
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return dark;
}

/** Runs `act` every `ms` while `on` and while the preview can be seen. */
export function useEvery(ms: number, on: boolean, act: () => void) {
  const { seen } = useStage();
  const latest = useRef(act);
  useEffect(() => {
    latest.current = act;
  });
  useEffect(() => {
    if (!on || !seen) return;
    const id = window.setInterval(() => latest.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, on, seen]);
}

/**
 * Esc closes what is `on`, also when the pressed button is gone and nothing has the focus any more,
 * but not while the visitor is elsewhere on the page. The focus then goes back to `home`.
 */
export function useEscape(on: boolean, act: () => void, home: string) {
  const latest = useRef(act);
  useEffect(() => {
    latest.current = act;
  });
  useEffect(() => {
    if (!on) return;
    const press = (e: KeyboardEvent) => {
      const at = document.activeElement;
      if (e.key !== "Escape" || (at && at !== document.body && !at.closest(".lp-frame"))) return;
      latest.current();
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) document.querySelector<HTMLElement>(home)?.focus({ preventScroll: true });
      });
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [on, home]);
}

/** The time of the visitor, renewed every ten seconds. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** One pending step at a time: a new one replaces the last, and nothing fires after the preview is gone. */
export function useLater() {
  const id = useRef(0);
  useEffect(() => () => window.clearTimeout(id.current), []);
  return useCallback((ms: number, act: () => void) => {
    window.clearTimeout(id.current);
    id.current = window.setTimeout(act, ms);
  }, []);
}

/** Size of an element in the app's points, whatever the scale of the desk. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Something to drag or to move with the arrow keys. Its value runs from 0 to 1. */
export function Slider({
  label,
  value,
  set,
  done,
  upright,
  slop = 0,
  step = 0.05,
  said,
  className,
  children,
}: {
  label: string;
  value: number;
  set: (value: number) => void;
  done?: () => void;
  upright?: boolean;
  /** how far the pointer has to move first, for sliders that lie behind other things */
  slop?: number;
  step?: number;
  /** what a screen reader says instead of a percentage */
  said?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const tell = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(upright ? clamp(1 - (e.clientY - r.top) / r.height) : clamp((e.clientX - r.left) / r.width));
  };
  const end = () => {
    if (from.current) done?.();
    from.current = null;
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation={upright ? "vertical" : "horizontal"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      aria-valuetext={said}
      className={cx("lp-slider", upright && "upright", className)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = { x: e.clientX, y: e.clientY, moved: slop === 0 };
        if (slop === 0) tell(e);
      }}
      onPointerMove={(e) => {
        const start = from.current;
        if (!start) return;
        if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < slop) return;
        start.moved = true;
        tell(e);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        set(clamp(value + by));
        done?.();
      }}
    >
      {children}
    </div>
  );
}

// ---- springs

/** A spring as a CSS easing, so the browser moves things without a script running. */
function springEasing(response: number, damping: number) {
  const om = (2 * Math.PI) / response;
  const d = om * Math.sqrt(1 - damping * damping);
  const at = (t: number) => 1 - Math.exp(-damping * om * t) * (Math.cos(d * t) + ((damping * om) / d) * Math.sin(d * t));
  const end = 6 / (damping * om);
  const points = Array.from({ length: 33 }, (_, i) => (i === 32 ? 1 : at((end * i) / 32)).toFixed(4));
  return `${Math.round(end * 1000)}ms linear(${points.join(",")})`;
}
export const springs = {
  "--morph": springEasing(0.42, 0.8),
  "--quick": springEasing(0.3, 0.85),
} as React.CSSProperties;

// ---- the colour that flows

export type Work = "think" | "read" | "edit" | "write" | "run" | "web";
export type Flow =
  /** fills up to a level, ripples when it changes and then rests */
  | { kind: "level"; value: number; tint: string; strength?: number; bold?: boolean; creeps?: boolean; pulse?: string | number }
  /** an agent at work: a movement for each kind of work */
  | { kind: "work"; work: Work; tint: string }
  /** something waits for an answer: it beats about once a second */
  | { kind: "beat"; tint: string };

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a)})`;

/** Everything left of a wavy edge. `rough` is 1 right after a change and calms down to 0. */
function wave(g: CanvasRenderingContext2D, w: number, h: number, level: number, kick: number, rough: number, back: boolean) {
  if (level < 0.002) return false;
  const room = Math.min(1, level * 12);
  const amp = Math.min(9, h * 0.13) * (0.25 + 0.75 * rough) * room;
  const phase = back ? 1.5 - kick * 4 : kick * 5;
  const edge = w * level + (back ? Math.min(9, h * 0.12) * room : 0) + (level > 0.97 ? amp * 2 : 0);
  g.beginPath();
  g.moveTo(0, 0);
  for (let i = 0; i <= 16; i++) g.lineTo(Math.max(0, edge + amp * Math.sin((i / 16) * 2.4 * Math.PI + phase)), (h * i) / 16);
  g.lineTo(0, h);
  g.closePath();
  return true;
}

function across(g: CanvasRenderingContext2D, from: number, to: number, stops: [number, string][]) {
  const paint = g.createLinearGradient(from, 0, Math.max(from + 1, to), 0);
  stops.forEach(([at, color]) => paint.addColorStop(at, color));
  return paint;
}

function drawWork(g: CanvasRenderingContext2D, w: number, h: number, work: Work, tint: Rgb, t: number) {
  g.fillStyle = rgba(tint, 0.07);
  g.fillRect(0, 0, w, h);
  if (work === "read" || work === "web") {
    // a light moving over the page
    const band = h * 3;
    const left = -band + (w + band) * ((t / 2.2) % 1);
    g.fillStyle = across(g, left, left + band, [[0, rgba(tint, 0)], [0.5, rgba(tint, 0.34)], [1, rgba(tint, 0)]]);
    g.fillRect(left, 0, band, h);
    return;
  }
  // a line being written: runs to the end, fades, starts over
  const line = (t / 2.4) % 1;
  const [level, alpha, pace] =
    work === "think" ? [0.5 + 0.24 * Math.sin(t * 1.3), 1, 1]
    : work === "run" ? [0.55 + 0.3 * Math.sin(t * 2.6), 1, 1.8]
    : [Math.min(1, line / 0.8), line < 0.8 ? 1 : (1 - line) / 0.2, 1];
  for (const back of [true, false]) {
    if (!wave(g, w, h, level, t * 0.6 * pace, 0.8, back)) continue;
    g.fillStyle = across(g, 0, w * level, [[0, rgba(tint, 0.04 * alpha)], [1, rgba(tint, (back ? 0.12 : 0.26) * alpha)]]);
    g.fill();
  }
}

function drawLevel(g: CanvasRenderingContext2D, w: number, h: number, flow: Flow & { kind: "level" }, level: number, kick: number, rough: number) {
  const tint = rgb(flow.tint);
  const strength = flow.strength ?? 1;
  for (const [back, from, to] of [[true, 0.03, 0.14], [false, 0.08, 0.26]] as const) {
    if (!wave(g, w, h, level, kick, rough, back)) continue;
    const a = (flow.bold ? to * 1.05 : from) * strength;
    const b = to * (flow.bold ? 1.4 : 1) * strength;
    g.fillStyle = across(g, 0, w * Math.max(0.05, flow.value), [[0, rgba(tint, a)], [1, rgba(tint, b)]]);
    g.fill();
  }
}

export function Wash({ flow }: { flow: Flow }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { seen, still } = useStage();
  const latest = useRef(flow);
  const run = useRef<() => void>(() => {});
  const signal = flow.kind === "level" ? `${flow.value}|${flow.pulse}|${flow.tint}` : flow.kind === "work" ? flow.work + flow.tint : flow.tint;

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    let frame = 0;
    let before = 0;
    let level = 0;
    let speed = 0;
    let kick = 0;
    let kicked = -1;
    let pulse: Flow | null = null;

    const draw = (now: number) => {
      frame = 0;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dense = Math.min(3, (window.devicePixelRatio || 1) * 1.25);
      if (el.width !== Math.round(w * dense) || el.height !== Math.round(h * dense)) {
        el.width = Math.round(w * dense);
        el.height = Math.round(h * dense);
      }
      g.setTransform(dense, 0, 0, dense, 0, 0);
      g.clearRect(0, 0, w, h);
      const f = latest.current;
      const dt = Math.min(0.04, before ? (now - before) / 1000 : 0.016);
      before = now;

      if (f.kind === "level") {
        const was = pulse?.kind === "level" ? pulse : null;
        const jump = Math.abs(f.value - level) > (f.creeps ? 0.05 : 0.002);
        if (was !== f) {
          if (jump || was?.pulse !== f.pulse) kicked = now;
          pulse = f;
        }
        if (still || (f.creeps && !jump && Math.abs(speed) < 0.05)) level = f.value;
        else {
          // response 0.35, damping 0.85
          const om = 18;
          speed += (om * om * (f.value - level) - 2 * 0.85 * om * speed) * dt;
          level += speed * dt;
        }
        const x = kicked < 0 || still ? 1 : clamp((now - kicked) / 900);
        const eased = 1 - (1 - x) * (1 - x);
        drawLevel(g, w, h, f, clamp(level), kick + eased, 1 - eased);
        const resting = x >= 1 && Math.abs(level - f.value) < 0.001 && Math.abs(speed) < 0.01;
        if (x >= 1 && kicked >= 0) {
          kick += 1;
          kicked = -1;
        }
        if (resting) {
          before = 0;
          return;
        }
      } else if (f.kind === "work") {
        drawWork(g, w, h, f.work, rgb(f.tint), still ? 1.2 : now / 1000);
        if (still) return;
      } else {
        const beat = still ? 0.6 : Math.pow(0.5 + 0.5 * Math.cos((now / 1000) * 2 * Math.PI), 1.6);
        const tint = rgb(f.tint);
        g.fillStyle = across(g, 0, w, [[0, rgba(tint, 0.03 + 0.05 * beat)], [1, rgba(tint, 0.12 + 0.22 * beat)]]);
        g.fillRect(0, 0, w, h);
        if (still) return;
      }
      frame = requestAnimationFrame(draw);
    };
    run.current = () => {
      if (!frame && seen) frame = requestAnimationFrame(draw);
    };
    const size = new ResizeObserver(() => run.current());
    size.observe(el);
    run.current();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      run.current = () => {};
    };
  }, [seen, still]);

  useEffect(() => {
    latest.current = flow;
    run.current();
  }, [signal]); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvas} className="lp-wash" aria-hidden />;
}

export function Equalizer({ on }: { on: boolean }) {
  return (
    <span className={cx("lp-eq", on && "on")} aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
