/** Where everything on the bar stands. Carried over from Rynbar's own plan.rs, in its points. */

export type Piece = "windows" | "code" | "status" | "clock";
/** left, middle, right */
export type Plan = [Piece[], Piece[], Piece[]];
export type Form = "islands" | "full" | "dock";
export type Rect = { x: number; y: number; w: number; h: number };

export const pieceNames: Record<Piece, string> = { windows: "Start and apps", code: "Code", status: "Status", clock: "Clock" };
export const presets: { id: string; name: string; about: string; plan: Plan }[] = [
  { id: "code", name: "Code", about: "Apps on the left", plan: [["windows"], ["code"], ["status", "clock"]] },
  { id: "apps", name: "Apps", about: "Code on the left", plan: [["code"], ["windows"], ["status", "clock"]] },
  { id: "clock", name: "Clock", about: "Code on the right", plan: [["windows"], ["clock"], ["code", "status"]] },
];

const BAR = 52;
const PAD = 4;
const GAP = 8;
const START = 44;
const CELL = 48;
const NARROW = 36;
const BESIDE = 6;
const PILL = 112;

export type Layout = {
  slabs: (Rect | null)[];
  /** the part a piece of glass belongs to, if it is there for that part alone */
  owner: (Piece | null)[];
  pieces: Record<Piece, Rect>;
  start: Rect;
  apps: Rect[];
  /** a line between the status and the clock */
  line: boolean;
};

export function arrange(plan: Plan, form: Form, need: { apps: number; status: number; clock: number; code: number }, room: number): Layout {
  const islands = form === "islands";
  // neighbours share one piece of glass, only the pill of Code always has its own
  const zones = plan.map((zone) => {
    const runs: Piece[][] = [];
    for (const piece of zone) {
      const last = runs[runs.length - 1];
      if (last && piece !== "code" && last[0] !== "code") last.push(piece);
      else runs.push([piece]);
    }
    return runs;
  });
  const used = zones.filter((z) => z.length).length;
  const shared = zones.flat().filter((run) => run[0] !== "code").length;
  const around = islands ? shared * PAD * 2 : PAD * 2;
  const between = Math.max(0, used - 1) * GAP;
  const beside = zones.reduce((sum, z) => sum + Math.max(0, z.length - 1) * GAP, 0);

  const left = room - around - between - beside - need.status - need.clock - START - BESIDE * 2;
  const code = Math.min(need.code, Math.max(left - need.apps * NARROW, Math.min(PILL, need.code)));
  const free = Math.max(0, left - code);
  const cell = need.apps ? Math.min(CELL, Math.max(NARROW, free / need.apps)) : CELL;
  const shown = Math.min(need.apps, Math.floor(free / cell + 0.001));

  const width = (piece: Piece) =>
    piece === "windows" ? START + (shown ? BESIDE * 2 + shown * cell : 0) : piece === "code" ? code : piece === "status" ? need.status : need.clock;
  const pad = (run: Piece[]) => (islands && run[0] !== "code" ? PAD : 0);
  const span = (run: Piece[]) => run.reduce((sum, piece) => sum + width(piece), 0) + pad(run) * 2;
  const wide = zones.map((z) => z.reduce((sum, run) => sum + span(run), 0) + Math.max(0, z.length - 1) * GAP);

  const out: Layout = { slabs: [null, null, null, null], owner: [null, null, null, null], pieces: {} as Record<Piece, Rect>, start: { x: 0, y: 0, w: 0, h: 0 }, apps: [], line: false };
  const gap = (w: number) => (w > 0 ? GAP : 0);
  const edge = form === "full" ? PAD : 0;
  let from: number[];
  if (form === "dock") {
    const all = wide[0] + wide[1] + wide[2] + between + PAD * 2;
    const x = Math.max(0, (room - all) / 2);
    const middle = x + PAD + wide[0] + gap(wide[0]);
    from = [x + PAD, middle, middle + wide[1] + gap(wide[1])];
    out.slabs[1] = { x, y: 0, w: all, h: BAR };
  } else {
    const least = edge + wide[0] + gap(wide[0]);
    const most = room - edge - wide[2] - gap(wide[2]) - wide[1];
    from = [edge, Math.max(Math.min((room - wide[1]) / 2, most), least), room - edge - wide[2]];
    if (form === "full") out.slabs[1] = { x: 0, y: 0, w: room, h: BAR };
  }

  zones.forEach((zone, i) => {
    let at = from[i];
    zone.forEach((run, n) => {
      const w = span(run);
      if (run[0] === "code") {
        out.pieces.code = islands ? { x: at, y: 0, w, h: BAR } : { x: at, y: 6, w, h: BAR - 12 };
        at += w + GAP;
        return;
      }
      if (islands) {
        const slab = n > 1 ? 3 : i;
        out.slabs[slab] = { x: at, y: 0, w, h: BAR };
        out.owner[slab] = run.length === 1 ? run[0] : null;
      }
      let x = at + pad(run);
      run.forEach((piece, k) => {
        const r = { x, y: PAD, w: width(piece), h: BAR - PAD * 2 };
        x += r.w;
        out.pieces[piece] = r;
        if (piece === "windows") {
          out.start = { ...r, w: START };
          out.apps = Array.from({ length: shown }, (_, j) => ({ ...r, x: r.x + START + BESIDE + j * cell, w: cell }));
        }
        if (piece === "clock") out.line = k > 0;
      });
      at += w + GAP;
    });
  });
  return out;
}

/** The third of the bar a part is let go over, and the part it comes in front of. */
export function dropAt(layout: Layout, plan: Plan, piece: Piece, x: number, room: number) {
  const zone = Math.max(0, Math.min(2, Math.floor((x / room) * 3)));
  const before = plan[zone].find((other) => other !== piece && layout.pieces[other].x + layout.pieces[other].w / 2 > x);
  return { zone, before };
}

/** Moves a part to a third, in front of another part or, if none is given, to its usual order there. */
export function put(plan: Plan, piece: Piece, zone: number, before?: Piece): Plan {
  const next = plan.map((z) => z.filter((p) => p !== piece)) as Plan;
  const at = before ? next[zone].indexOf(before) : -1;
  next[zone].splice(at < 0 ? next[zone].length : at, 0, piece);
  return next;
}
