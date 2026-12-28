"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./live.css";
import "./rynbar.css";
import { clamp, cx, Equalizer, Icon, mmss, Slider, springs, Stage, useEvery, useLater, useNow, usePageDark, useStage, Wash, type Flow, type Work } from "./kit";
import type { IconName } from "./icons";
import { markPath } from "./mark";
import { arrange, dropAt, pieceNames, presets, put, type Form, type Piece, type Plan, type Rect } from "./rynbar-plan";
import { apps, WindowFace, type AppKey } from "./rynbar-windows";
import { Arabic, Cover, songs, useAgent, usePlayer, useVerses, type ChatLine, type Player, type Verses } from "./samples";

/**
 * Rynbar in the browser: its bar and panels, drawn again from the sizes, colours and movements in the program's own source
 * (github.com/rayenking/rynbar, app/src). Apps, windows, names and chats are made up, and nothing leaves the page.
 */

const BAR = 52;
const HEIGHT = 720;
/** the most a panel may take, so it stays on the desk */
const TALLEST = HEIGHT - BAR - 32;

type Panel = "start" | "quick" | "month" | "clips" | "switch" | "code" | "music" | "quran" | null;
type Idle = "still" | "logo" | "waves" | "eyes" | "redraw" | "facts";
type StartIcon = "rynbar" | "tiles" | "round" | "dots" | "ring";
type Theme = "auto" | "light" | "dark";
type Win = { id: number; app: AppKey; title: string; down: boolean };
type Menu = { x: number; app?: AppKey };

const tints = {
  think: ["#7a4fb5", "#bf8cff"],
  read: ["#2f7fd0", "#4da3ff"],
  edit: ["#b07a1e", "#e3b04b"],
  run: ["#b4552d", "#ff9466"],
  web: ["#1f8f93", "#3fc8c4"],
  ask: ["#b4470f", "#ff9f0a"],
  write: ["#4f7a42", "#80b96a"],
  bad: ["#b3261e", "#ff7a6b"],
} satisfies Record<Work | "ask" | "bad", [string, string]>;

const firstNews = [
  { id: 1, title: "Tea is ready", text: "The timer of 4 minutes has ended.", ago: "2 min" },
  { id: 2, title: "12 new pictures", text: "They came from your camera.", ago: "16 min" },
];
const firstCopies = [
  { id: 1, text: "Flour 500 g, water 340 ml, salt 10 g, yeast 3 g. Rest for 12 hours.", from: "Notes", at: "14:32" },
  { id: 2, picture: true, text: "Picture 1920 × 1080", from: "Photos", at: "14:20" },
  { id: 3, text: "cargo build --release", from: "Terminal", at: "14:05" },
  { id: 4, text: "Meet at the north gate at half past nine, bring a warm jacket.", from: "Notes", at: "13:47" },
  { id: 5, text: "#4f7a42", from: "Editor", at: "13:10" },
];
const firstChat: ChatLine[] = [
  { kind: "you", text: "Remind me when the tomatoes need water, and test it" },
  { kind: "tool", name: "edit", what: "src/reminder.rs", lines: [48, 6], done: true },
  { kind: "agent", text: "The reminder follows the weather now: after rain it waits a day. All 14 tests pass." },
];
const facts = [
  ["Water the plants", "garden, 12m"],
  ["3 chats today", "all in one folder"],
];

const clockOf = (now: Date) => `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
const speaker = (volume: number, muted: boolean): IconName => (muted || volume === 0 ? "speaker_mute" : volume < 0.4 ? "speaker_1" : "speaker_2");

// ---- the state of the bar

function useBar() {
  const [plan, setPlan] = useState<Plan>(presets[0].plan);
  const [form, setForm] = useState<Form>("islands");
  const [theme, setTheme] = useState<Theme>("auto");
  const [icon, setIcon] = useState<StartIcon>("rynbar");
  const [idle, setIdle] = useState<Idle>("still");
  const [quran, setQuran] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [arranging, setArranging] = useState(false);
  const [settings, setSettings] = useState(false);
  const [gone, setGone] = useState(false);
  const [say, setSay] = useState("");
  const [flash, setFlash] = useState<{ title: string; icon: IconName; good: boolean } | null>(null);
  const laterFlash = useLater();

  const [pins, setPins] = useState<AppKey[]>(["files", "web", "notes", "term", "photos"]);
  // the last one is in front
  const [windows, setWindows] = useState<Win[]>([
    { id: 1, app: "term", title: "garden", down: true },
    { id: 2, app: "notes", title: "Seed list", down: true },
    { id: 3, app: "web", title: "Tides and moon this week", down: false },
  ]);
  const serial = useRef(10);

  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const [bright, setBright] = useState(0.85);
  const [news, setNews] = useState(firstNews);
  const [seen, setSeen] = useState(false);
  const [copies, setCopies] = useState(firstCopies);
  const agent = useAgent({
    file: "reminder.rs",
    path: "src/reminder.rs",
    command: "cargo test",
    chat: firstChat,
    notes: "On your PC this answer comes from Claude Code, OpenCode or Antigravity CLI; here it is written into the page.",
  });

  const front = windows.findLast((w) => !w.down);
  const raise = (id: number) => setWindows((all) => [...all.filter((w) => w.id !== id), ...all.filter((w) => w.id === id).map((w) => ({ ...w, down: false }))]);
  const lower = (id: number) => setWindows((all) => all.map((w) => (w.id === id ? { ...w, down: true } : w)));
  const launch = (app: AppKey, title = apps[app].title) => {
    setPanel(null);
    setWindows((all) => [...all, { id: ++serial.current, app, title, down: false }].slice(-7));
  };
  const alert = (title: string, sign: IconName, good = true) => {
    setFlash({ title, icon: sign, good });
    laterFlash(2000, () => setFlash(null));
  };
  const show = (next: Panel) => {
    setMenu(null);
    setArranging(false);
    if (next === "month") setSeen(true);
    setPanel((now) => (now === next ? null : next));
  };

  return {
    plan, form, theme, icon, idle, quran, panel, menu, arranging, settings, gone, say, flash, pins, windows, front, volume, muted, bright, news, seen, copies, agent,
    setPlan, setForm, setTheme, setIcon, setIdle, setPanel, setMenu, setSettings, setGone, setSay, setPins, setBright, setNews, setCopies,
    raise, lower, launch, alert, show,
    close: (id: number) => setWindows((all) => all.filter((w) => w.id !== id)),
    setQuran: (on: boolean) => {
      setQuran(on);
      setPanel(on ? "quran" : null);
    },
    setVolume: (v: number) => {
      setMuted(false);
      setVolume(v);
    },
    mute: () => {
      setMuted(!muted);
      alert(muted ? "Sound on" : "Muted", muted ? "speaker_2" : "speaker_mute", muted);
    },
    arrangeNow: (on: boolean) => {
      setPanel(null);
      setMenu(null);
      setSettings(false);
      setArranging(on);
    },
    /** as on Windows: shows the app, brings the next of its windows, or puts it away */
    press: (app: AppKey) => {
      setPanel(null);
      const own = windows.filter((w) => w.app === app);
      if (!own.length) return launch(app);
      if (front?.app !== app) return raise(own[own.length - 1].id);
      if (own.length > 1) return raise(own[0].id);
      lower(front.id);
    },
  };
}
type Bar = ReturnType<typeof useBar>;
type Parts = { bar: Bar; dark: boolean; player: Player; verses: Verses };
const tint = (name: keyof typeof tints, dark: boolean) => tints[name][dark ? 1 : 0];

// ---- small parts

function Mark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 1000 1000" width={size} height={size} aria-hidden className="lp-icon">
      <path fill="currentColor" d={markPath} />
    </svg>
  );
}

function StartSign({ kind }: { kind: StartIcon }) {
  if (kind === "rynbar") return <span className="rb-start disc"><Mark size={20} /></span>;
  if (kind === "dots") return <span className="rb-start dots">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>;
  if (kind === "ring") return <span className="rb-start hoop"><i /></span>;
  return <span className={cx("rb-start tiles", kind === "round" && "disc")}>{[0, 1, 2, 3].map((i) => <i key={i} />)}</span>;
}

export function AppTile({ app, size }: { app: AppKey; size: number }) {
  const a = apps[app];
  return (
    <span className="rb-app" style={{ width: size, height: size, borderRadius: size * 0.26, background: a.color, color: a.ink }}>
      <Icon name={a.icon} filled size={size * 0.62} />
    </span>
  );
}

function Tool({ label, icon, size = 18, filled, className, onClick }: { label: string; icon: IconName; size?: number; filled?: boolean; className?: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx("rb-tool", className)} onClick={onClick}>
      <Icon name={icon} size={size} filled={filled} />
    </button>
  );
}

function Since({ at }: { at: number }) {
  const [, tick] = useState(0);
  useEvery(500, true, () => tick((n) => n + 1));
  return <>{mmss((Date.now() - at) / 1000)}</>;
}

// ---- what the pill says

type Face = { id: string; flow?: Flow; sign: React.ReactNode; text: string; more?: string; side?: React.ReactNode; strong?: boolean };

function faceOf({ bar: b, dark, player, verses }: Parts, fact: number): Face {
  const { step } = b.agent;
  if (b.flash)
    return { id: b.flash.title, strong: true, flow: { kind: "level", value: 1, tint: tint(b.flash.good ? "write" : "bad", dark), strength: 1.3 }, sign: <Icon name={b.flash.icon} size={18} filled />, text: b.flash.title };
  if (step === "ask")
    return {
      id: "ask",
      strong: true,
      flow: { kind: "beat", tint: tint("ask", dark) },
      sign: <span className="rb-beat" style={{ color: tint("ask", dark) }}><Icon name="warning" size={20} /></span>,
      text: "Needs your permission",
      side: "View",
    };
  if (step)
    return { id: step.work, flow: { kind: "work", work: step.work, tint: tint(step.work, dark) }, sign: <Sign work={step.work} />, text: step.text, side: <Since at={b.agent.since} /> };
  if (b.quran && verses.word !== null)
    return {
      id: "verse",
      flow: { kind: "level", value: (verses.word + 1) / verses.words.length, tint: dark ? "#6cc7a2" : "#2e7d62", pulse: verses.index },
      sign: <Icon name="book_open" size={20} />,
      text: `Ar-Rahman 55:${verses.index + 1}`,
      more: "Mishary Alafasy",
      side: <Equalizer on />,
    };
  if (player.playing)
    return {
      id: player.song.title,
      flow: { kind: "level", value: player.level, tint: dark ? player.song.dark : player.song.light, creeps: true, pulse: player.song.title },
      sign: <Cover song={player.song} size={30} />,
      text: player.song.title,
      more: player.song.artist,
      side: <Equalizer on />,
    };
  const accent = tint("write", dark);
  const sign = b.idle === "eyes" ? <span className="rb-eyes"><i /><i /></span> : <span className={cx("rb-mark", b.idle === "redraw" && "again")}><Mark size={20} /></span>;
  if (b.idle === "facts") return { id: `fact${fact}`, sign, text: facts[fact][0], more: facts[fact][1] };
  return { id: "idle", sign, text: b.idle === "logo" ? "" : "Code", flow: b.idle === "waves" ? { kind: "work", work: "think", tint: accent } : undefined };
}

function Sign({ work }: { work: Work }) {
  if (work === "read") return <span className="rb-readeyes"><i /><i /></span>;
  if (work === "write") return <span className="rb-dots"><i /><i /><i /></span>;
  const icon = { think: "brain", edit: "edit", run: "window_console", web: "globe" }[work] as IconName;
  return <span className={work === "edit" ? "rb-pen" : "rb-beat"}><Icon name={icon} size={20} /></span>;
}

// ---- the bar

const place = (r: Rect, up = 0): React.CSSProperties => ({ left: r.x, width: r.w, bottom: 8 + r.y + up, height: r.h });

function BarView(p: Parts) {
  const { bar: b, dark, player } = p;
  const { width } = useStage();
  const room = width - 16;
  const narrow = room < 640;
  const now = useNow();
  const [fact, setFact] = useState(0);
  useEvery(5000, b.idle === "facts", () => setFact((f) => (f + 1) % facts.length));

  const open: AppKey[] = [...new Set(b.windows.map((w) => w.app))];
  const list = [...b.pins, ...open.filter((a) => !b.pins.includes(a))].slice(0, narrow ? 2 : room < 860 ? 4 : 7);
  const face = faceOf(p, fact);
  const quiet = face.id === "idle";
  const layout = arrange(b.plan, b.form, { apps: list.length, status: narrow ? 48 : 164, clock: narrow ? 88 : 108, code: quiet ? (b.idle === "logo" ? 52 : 112) : face.id.startsWith("fact") ? 220 : 312 }, room);

  const [drag, setDrag] = useState<{ piece: Piece; by: number; to: { zone: number; before?: Piece } } | null>(null);
  const from = useRef<{ x: number; scale: number } | null>(null);
  const moved = (piece: Piece) => (drag?.piece === piece ? { transform: `translateX(${drag.by}px)`, zIndex: 9 } : undefined);

  const grown = b.panel === "code" || b.panel === "music" || b.panel === "quran";
  const pill = layout.pieces.code;
  const sheet = useRef<HTMLDivElement>(null);
  const [sheetHigh, setSheetHigh] = useState(0);
  useLayoutEffect(() => {
    if (!sheet.current) return setSheetHigh(0);
    const el = sheet.current;
    const read = () => setSheetHigh(el.offsetHeight);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, [b.panel]);
  const wide = Math.min(640, room);
  const pillNow = grown ? { x: clamp(pill.x + pill.w / 2 - wide / 2, 0, room - wide), y: pill.y, w: wide, h: pill.h + sheetHigh } : pill;
  const tabs: { id: Panel; icon: IconName; label: string }[] = [
    { id: "code", icon: "braces", label: "Code" },
    { id: "music", icon: "music_note_2", label: "Music" },
    ...(b.quran ? [{ id: "quran" as const, icon: "book_open" as const, label: "Quran" }] : []),
  ];
  const home: Panel = b.agent.step ? "code" : face.id === "verse" ? "quran" : player.playing ? "music" : "code";

  const slab = (r: Rect | null, i: number) => r && <span key={i} className={cx("rb-slab", drag && layout.owner[i] === drag.piece && "carried")} style={{ ...place(r), ...(drag && layout.owner[i] === drag.piece ? moved(drag.piece) : {}) }} />;

  return (
    <div
      className={cx("rb-bar", b.arranging && "arranging", b.form)}
      onContextMenu={(e) => {
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        const app = (e.target as Element).closest<HTMLElement>("[data-app]")?.dataset.app as AppKey | undefined;
        b.setPanel(null);
        b.setMenu({ x: ((e.clientX - r.left) / r.width) * room, app });
      }}
    >
      {b.arranging && [0, 1, 2].map((i) => <span key={i} className={cx("rb-zone", drag?.to.zone === i && "hot")} style={{ left: (i * (room + 8)) / 3, width: (room - 16) / 3 }} />)}
      {layout.slabs.map(slab)}

      <button type="button" className="rb-item" style={{ ...place(layout.start), ...moved("windows") }} aria-label="Start" aria-expanded={b.panel === "start"} onClick={() => b.show("start")}>
        <StartSign kind={b.icon} />
      </button>
      {list.slice(0, layout.apps.length).map((app, i) => {
        const own = b.windows.filter((w) => w.app === app);
        const isFront = b.front?.app === app;
        return <AppButton key={app} bar={b} app={app} own={own} front={isFront} style={{ ...place(layout.apps[i]), ...moved("windows") }} at={layout.apps[i]} room={room} />;
      })}

      <button type="button" className={cx("rb-item rb-status", narrow && "narrow")} style={{ ...place(layout.pieces.status), ...moved("status") }} aria-label={`Quick panel. Volume ${Math.round(b.volume * 100)} %, battery 86 %`} aria-expanded={b.panel === "quick"} onClick={() => b.show("quick")}>
        {!narrow && <Icon name="wifi_1" size={18} />}
        <Icon name={speaker(b.volume, b.muted)} size={18} />
        {!narrow && <><b>86%</b><i className="rb-battery"><i style={{ width: "86%" }} /></i></>}
      </button>
      <button type="button" className={cx("rb-item rb-clock", layout.line && "line")} style={{ ...place(layout.pieces.clock), ...moved("clock") }} aria-label={`Calendar and notifications, ${clockOf(now)}`} aria-expanded={b.panel === "month"} onClick={() => b.show("month")}>
        {!b.seen && b.news.length > 0 && !narrow && <em>{b.news.length}</em>}
        <span><b>{clockOf(now)}</b><small>{now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</small></span>
      </button>

      <div className={cx("rb-pill", grown && "grown", b.form !== "islands" && "inside", drag?.piece === "code" && "carried")} style={{ ...place(pillNow), ...moved("code"), borderRadius: Math.min(30, pill.h / 2) }}>
        {grown && (
          <div className="rb-sheet" ref={sheet} key={b.panel} style={{ width: wide }}>
            {b.panel === "code" ? <CodeSheet {...p} /> : b.panel === "music" ? <MusicSheet {...p} /> : <QuranSheet {...p} />}
          </div>
        )}
        <div className="rb-face" style={{ height: pill.h }}>
          {face.flow && <Wash key={grown ? "open" : "shut"} flow={face.flow} />}
          <button type="button" className="rb-cover" aria-label={grown ? "Close the panel" : face.id === "idle" ? "Open Code" : `${face.text}. Open the panel`} aria-expanded={grown} onClick={() => (grown ? b.setPanel(null) : b.show(home))} />
          <span className="rb-sign">{face.sign}</span>
          {face.text && <span className="rb-say" key={face.id}><b>{face.text}</b>{face.more && <small>{face.more}</small>}</span>}
          {grown && (
            <span className="rb-tabs">
              {tabs.map((t) => <button key={t.id} type="button" aria-label={t.label} title={t.label} aria-current={b.panel === t.id ? "page" : undefined} onClick={() => b.setPanel(t.id)}><Icon name={t.icon} size={18} /></button>)}
            </span>
          )}
          <span className="rb-side">{grown ? "Close" : face.side}</span>
          {!grown && b.agent.step && player.playing && pill.w > 250 && <Cover song={player.song} size={28} />}
        </div>
      </div>

      {b.arranging &&
        (Object.keys(pieceNames) as Piece[]).map((piece) => {
          const r = layout.pieces[piece];
          const zone = b.plan.findIndex((z) => z.includes(piece));
          const move = (by: number) => b.setPlan(put(b.plan, piece, clamp(zone + by, 0, 2)));
          return (
            <button
              key={piece}
              type="button"
              className="rb-handle"
              style={{ ...place(r), ...moved(piece) }}
              aria-label={`${pieceNames[piece]}, ${["left", "middle", "right"][zone]}. Drag it, or move it with the arrow keys`}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") move(-1);
                else if (e.key === "ArrowRight") move(1);
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                from.current = { x: e.clientX, scale: e.currentTarget.getBoundingClientRect().width / r.w };
                setDrag({ piece, by: 0, to: { zone } });
              }}
              onPointerMove={(e) => {
                if (!from.current || drag?.piece !== piece) return;
                const by = clamp((e.clientX - from.current.x) / from.current.scale, -r.x, room - r.w - r.x);
                setDrag({ piece, by, to: dropAt(layout, b.plan, piece, r.x + r.w / 2 + by, room) });
              }}
              onPointerUp={() => {
                if (drag && Math.abs(drag.by) > 6) b.setPlan(put(b.plan, piece, drag.to.zone, drag.to.before));
                from.current = null;
                setDrag(null);
              }}
              onPointerCancel={() => {
                from.current = null;
                setDrag(null);
              }}
            />
          );
        })}
      {b.arranging && <div className="rb-done"><span>Drag the parts left, middle or right</span><button type="button" onClick={() => b.arrangeNow(false)}>Done</button></div>}
      {b.menu && <BarMenu {...p} menu={b.menu} room={room} />}
      <Popups {...p} room={room} at={{ start: layout.start, quick: layout.pieces.status, month: layout.pieces.clock }} />
    </div>
  );
}

/** An app on the bar. Rest the pointer on it to see its windows. */
function AppButton({ bar: b, app, own, front, style, at, room }: { bar: Bar; app: AppKey; own: Win[]; front: boolean; style: React.CSSProperties; at: Rect; room: number }) {
  const [peek, setPeek] = useState(false);
  const later = useLater();
  const wide = own.length * 188 + 12;
  return (
    <span
      onPointerEnter={(e) => e.pointerType === "mouse" && !b.arranging && later(380, () => setPeek(true))}
      onPointerLeave={() => later(160, () => setPeek(false))}
    >
      <button type="button" data-app={app} className={cx("rb-item rb-appbutton", front && "front")} style={style} aria-label={`${apps[app].name}${own.length ? `, ${own.length} open` : ""}`} onClick={() => { setPeek(false); b.press(app); }}>
        <AppTile app={app} size={clamp(at.w - 16, 20, 28)} />
        {own.length > 0 && <i style={{ width: front ? 16 : 1 + Math.min(3, own.length) * 4 }} />}
      </button>
      {peek && own.length > 0 && !b.panel && !b.menu && (
        <div className="rb-pop rb-peek" style={{ left: clamp(at.x + at.w / 2 - wide / 2, 0, room - wide), width: wide }}>
          {own.map((w) => (
            <div key={w.id} className="rb-thumb">
              <span><AppTile app={app} size={16} /><b>{w.title}</b><Tool label={`Close ${w.title}`} icon="dismiss" size={12} onClick={() => b.close(w.id)} /></span>
              <button type="button" aria-label={`Go to ${w.title}`} onClick={() => { setPeek(false); b.raise(w.id); }}><Small win={w} width={164} /></button>
            </div>
          ))}
        </div>
      )}
    </span>
  );
}

/** A window as a small picture. */
function Small({ win, width }: { win: Win; width: number }) {
  return (
    <span className="rb-small" style={{ width, height: (width * 320) / 520 }} aria-hidden>
      <span style={{ transform: `scale(${width / 520})` }}><WindowFace app={win.app} /></span>
    </span>
  );
}

// ---- the panel that grows out of the pill

function CodeSheet({ bar: b, dark }: Parts) {
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { step, chat } = b.agent;
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [chat.length, step]);
  return (
    <div className="rb-code">
      <div className="rb-codehead">
        <span><Icon name="folder" size={16} />garden <i>/</i> <b>{chat.length ? "Water the plants" : "Start something new"}</b></span>
        <Tool label="New chat" icon="add" onClick={() => b.agent.reset()} />
      </div>
      <div className="rb-chat" ref={box} tabIndex={0} aria-label="Chat">
        {chat.length === 0 && <p className="soft">What should happen in garden?</p>}
        {chat.map((l, i) =>
          l.kind === "tool" ? (
            <div key={i} className="rb-step">
              {l.done ? { read: "Read", edit: "Edited", run: "Ran" }[l.name] : { read: "Reads", edit: "Edits", run: "Runs" }[l.name]} <code>{l.what}</code>
              {l.lines && <><em style={{ color: tint("write", dark) }}>+{l.lines[0]}</em><em style={{ color: tint("bad", dark) }}>-{l.lines[1]}</em></>}
              {!l.done && "…"}
            </div>
          ) : (
            <p key={i} className={l.kind === "you" ? "you" : undefined}>{l.text}</p>
          ),
        )}
      </div>
      {step === "ask" && (
        <div className="rb-permit" style={{ "--ask": tint("ask", dark) } as React.CSSProperties}>
          <span><b>Run this command?</b>cargo test</span>
          <button type="button" onClick={() => b.agent.answer(false)}>Deny</button>
          <button type="button" className="yes" onClick={() => b.agent.answer(true)}>Allow</button>
        </div>
      )}
      <form
        className="rb-write"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim() || step) return;
          b.agent.ask(text.trim());
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.currentTarget.value)} placeholder="Write what comes next" aria-label="Write to the agent" autoComplete="off" maxLength={300} />
        <div>
          <span className="rb-with"><i /><b>Build</b>Big Pickle</span>
          <span className="rb-full"><i style={{ "--full": chat.length ? "37%" : "2%" } as React.CSSProperties} />{chat.length ? "37%" : "2%"}</span>
          {step && <button type="button" className="stop" aria-label="Stop" title="Stop" onClick={() => b.agent.reset(chat)}><Icon name="stop" filled size={13} /></button>}
          <button type="submit" aria-label="Send" disabled={!!step || !text.trim()}><Icon name="arrow_up" filled size={18} /></button>
        </div>
      </form>
    </div>
  );
}

function MusicSheet({ player }: Parts) {
  const { song } = player;
  return (
    <div className="rb-player" style={{ background: song.solid }}>
      <Cover song={song} size={116} />
      <div>
        <b>{song.title}</b>
        <span>{song.artist}</span>
        <div className="rb-keys">
          <Tool label="Previous" icon="previous" filled onClick={player.previous} />
          <Tool label={player.playing ? "Pause" : "Play"} icon={player.playing ? "pause" : "play"} filled className="main" onClick={player.toggle} />
          <Tool label="Next" icon="next" filled onClick={player.next} />
        </div>
        <div className="rb-seek">
          <small>{mmss(player.at)}</small>
          <Slider label="Place in the song" value={player.level} set={player.seek} said={`${mmss(player.at)} of ${mmss(song.seconds)}`} className="rb-track"><i style={{ width: `${player.level * 100}%` }} /></Slider>
          <small>{mmss(song.seconds)}</small>
        </div>
      </div>
    </div>
  );
}

function QuranSheet({ bar: b, verses }: Parts) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    const at = el?.children[verses.index] as HTMLElement | undefined;
    if (el && at) el.scrollTo({ top: at.offsetTop - (el.clientHeight - at.offsetHeight) / 2, behavior: "smooth" });
  }, [verses.index]);
  const recite = () => {
    if (verses.word === null) b.setSay("In the program you hear one of 16 reciters. This page has no sound, so only the words light up.");
    verses.toggle();
  };
  return (
    <div className="rb-quran">
      <div className="rb-codehead"><span className="rb-surah"><b>55. Ar-Rahman</b>Maha Pengasih</span></div>
      <div className="rb-verses" ref={list}>
        {verses.all.map((v, i) => (
          <div key={i} role="button" tabIndex={0} aria-label={`Verse ${i + 1}`} aria-current={i === verses.index} onClick={() => verses.go(i)} onKeyDown={(e) => e.key === "Enter" && verses.go(i)}>
            <em>{i + 1}</em>
            <Arabic words={v.arabic.split(" ")} word={i === verses.index ? verses.word : null} size={30} />
            <p lang="id">{v.meaning}</p>
          </div>
        ))}
      </div>
      <div className="rb-reciter">
        <Tool label={verses.word === null ? "Recite (without sound here)" : "Pause"} icon={verses.word === null ? "play" : "pause"} filled className="main" onClick={recite} />
        <Tool label="Previous verse" icon="previous" filled size={17} onClick={() => verses.go(verses.index - 1)} />
        <Tool label="Next verse" icon="next" filled size={17} onClick={() => verses.go(verses.index + 1)} />
        <span className="rb-chip">Mishary Alafasy</span>
        <span className="grow" />
        <span>Verse {verses.index + 1} of 78</span>
      </div>
    </div>
  );
}

// ---- the panels above the bar

function Popups(p: Parts & { room: number; at: { start: Rect; quick: Rect; month: Rect } }) {
  const { bar: b, room, at } = p;
  if (b.panel === "switch") return <Switcher {...p} />;
  const wide = { start: Math.min(640, room), quick: Math.min(384, room), month: Math.min(384, room), clips: Math.min(420, room) };
  if (!b.panel || !(b.panel in wide)) return null;
  const kind = b.panel as keyof typeof wide;
  const w = wide[kind];
  const under = kind === "clips" ? { x: room / 2, w: 0 } : at[kind];
  const middle = under.x + under.w / 2;
  const x = middle < room / 3 ? 0 : middle > (room * 2) / 3 ? room - w : clamp(middle - w / 2, 0, room - w);
  return (
    <div className={cx("rb-pop", `for-${kind}`)} style={{ left: x, width: w, maxHeight: TALLEST }} key={kind}>
      {kind === "start" ? <StartMenu {...p} /> : kind === "quick" ? <Quick {...p} /> : kind === "month" ? <Month {...p} /> : <Clips {...p} />}
    </div>
  );
}

const pages: { name: string; icon: IconName }[] = [
  { name: "Display settings", icon: "desktop" },
  { name: "Sound settings", icon: "speaker_2" },
  { name: "Bluetooth settings", icon: "bluetooth" },
  { name: "Battery settings", icon: "battery_7" },
];

function StartMenu({ bar: b, player }: Parts) {
  const now = useNow();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState(!player.playing);
  const [all, setAll] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (search && window.matchMedia("(hover: hover)").matches) field.current?.focus({ preventScroll: true });
  }, [search]);
  const q = query.trim().toLowerCase();
  const names = (Object.keys(apps) as AppKey[]).filter((a) => !q || apps[a].name.toLowerCase().includes(q));
  const found = q ? pages.filter((x) => x.name.toLowerCase().includes(q)) : [];
  if (all) names.sort((x, y) => apps[x].name.localeCompare(apps[y].name));
  const later = (what: string) => () => {
    b.setPanel(null);
    b.setSay(`On your PC this ${what}.`);
  };
  return (
    <>
      <div className="rb-starthead">
        <span className="rb-start disc big"><Mark size={26} /></span>
        <span className="rb-when"><b>{clockOf(now)}</b><small>{now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</small></span>
        {search || !player.playing ? (
          <label className="rb-search"><Icon name="search" size={18} /><input ref={field} value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Type to search" aria-label="Search apps and settings" autoComplete="off" onKeyDown={(e) => { if (e.key === "Enter" && names[0] && q) b.launch(names[0]); }} /></label>
        ) : (
          <span className="rb-nowplaying">
            <Cover song={player.song} size={30} />
            <span><b>{player.song.title}</b><small>{player.song.artist}</small></span>
            <Tool label="Pause" icon="pause" filled size={14} onClick={player.toggle} />
          </span>
        )}
        {player.playing && !search && <Tool label="Search" icon="search" onClick={() => setSearch(true)} />}
        <Tool label="What you copied" icon="clipboard_paste" onClick={() => b.show("clips")} />
        <Tool label="Settings" icon="settings" onClick={() => { b.setPanel(null); b.setSettings(true); }} />
        <Tool label="Power" icon="power" onClick={later("offers lock, sleep, restart and shut down")} />
      </div>
      <div className="rb-pins">
        {names.slice(0, q ? 7 : 14).map((a, i) => (
          <button key={a} type="button" className={cx(q && i === 0 && "first")} onClick={() => b.launch(a)}><AppTile app={a} size={36} /><span>{apps[a].name}</span></button>
        ))}
        {found.map((x) => (
          <button key={x.name} type="button" onClick={later("opens that page of the Windows settings")}><span className="rb-app page"><Icon name={x.icon} size={22} /></span><span>{x.name}</span></button>
        ))}
        {!names.length && !found.length && <p>Nothing here is called “{query}”.</p>}
      </div>
      <div className="rb-startfoot">
        {([["Downloads", "arrow_download"], ["Documents", "document"], ["Pictures", "image"]] as [string, IconName][]).map(([name, icon]) => <Tool key={name} label={name} icon={icon} className="soft" onClick={() => b.launch("files", name)} />)}
        <button type="button" className="rb-all" aria-pressed={all} onClick={() => setAll(!all)}>All apps<Icon name={all ? "chevron_down" : "chevron_up"} size={12} /></button>
        <span className="grow" />
        <span className="rb-me"><em>S</em>Sam</span>
      </div>
    </>
  );
}

function Loud({ label, icon, value, set, press }: { label: string; icon: IconName; value: number; set: (v: number) => void; press?: () => void }) {
  return (
    <div className="rb-loud">
      {press ? <Tool label={`Mute ${label.toLowerCase()}`} icon={icon} size={20} onClick={press} /> : <span className="rb-tool"><Icon name={icon} size={20} /></span>}
      <Slider label={label} value={value} set={set} className="rb-slide"><i style={{ width: `${value * 100}%` }} /></Slider>
      <b>{Math.round(value * 100)}%</b>
    </div>
  );
}

function Quick({ bar: b, player }: Parts) {
  const [on, setOn] = useState({ wifi: true, bluetooth: true, mic: true });
  const [mixer, setMixer] = useState(false);
  const [each, setEach] = useState({ Music: 0.8, Browser: 0.55 });
  const tile = (key: keyof typeof on, name: string, icon: IconName, yes: string) => (
    <button type="button" className="rb-toggle" aria-pressed={on[key]} onClick={() => setOn({ ...on, [key]: !on[key] })}>
      <Icon name={icon} size={20} /><span><b>{name}</b><small>{on[key] ? yes : "Off"}</small></span><Icon name="chevron_right" size={13} />
    </button>
  );
  return (
    <>
      <div className="rb-toggles">
        {tile("wifi", "Wi-Fi", "wifi_1", "Lighthouse")}
        {tile("bluetooth", "Bluetooth", "bluetooth", "On")}
        {tile("mic", "Microphone", "mic", "On")}
        <button type="button" className="rb-toggle" onClick={() => { b.setPanel(null); b.setSay("On your PC this opens the screenshot tool of Windows."); }}><Icon name="screenshot" size={20} /><span><b>Screenshot</b><small>Win+Shift+S</small></span></button>
      </div>
      <div className="rb-quickplayer">
        <span><b>{player.song.title}</b><small>{player.song.artist}</small></span>
        <Tool label="Previous" icon="previous" size={17} onClick={player.previous} />
        <Tool label={player.playing ? "Pause" : "Play"} icon={player.playing ? "pause" : "play"} size={17} filled className="main" onClick={player.toggle} />
        <Tool label="Next" icon="next" size={17} onClick={player.next} />
      </div>
      <div className="rb-with-more">
        <Loud label="Volume" icon={speaker(b.volume, b.muted)} value={b.muted ? 0 : b.volume} set={b.setVolume} press={b.mute} />
        <Tool label="Volume of every app" icon={mixer ? "chevron_up" : "chevron_down"} size={13} onClick={() => setMixer(!mixer)} />
      </div>
      {mixer && (Object.keys(each) as (keyof typeof each)[]).map((name) => (
        <div key={name} className="rb-with-more app"><span>{name}</span><Loud label={`Volume of ${name}`} icon="music_note_2" value={each[name]} set={(v) => setEach({ ...each, [name]: v })} /></div>
      ))}
      <Loud label="Brightness" icon="brightness_high" value={b.bright} set={b.setBright} />
      <div className="rb-quickfoot">
        <b>86% · on battery</b><span className="grow" />
        <button type="button" onClick={() => { b.setPanel(null); b.setSay("On your PC this opens the quick settings of Windows."); }}>More</button>
        <Tool label="Settings" icon="settings" onClick={() => { b.setPanel(null); b.setSettings(true); }} />
      </div>
    </>
  );
}

function Month({ bar: b }: Parts) {
  const now = useNow();
  const [by, setBy] = useState(0);
  const first = new Date(now.getFullYear(), now.getMonth() + by, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const skip = (first.getDay() + 6) % 7;
  return (
    <>
      <div className="rb-newshead"><b>{b.news.length ? "Notifications" : "No notifications"}</b>{b.news.length > 0 && <button type="button" onClick={() => b.setNews([])}>Clear all</button>}</div>
      <div className="rb-news">
        {b.news.map((n) => (
          <button key={n.id} type="button" onClick={() => { b.setNews(b.news.filter((x) => x !== n)); b.setPanel(null); b.setSay("On your PC this opens the program that sent it."); }}>
            <Icon name="alert" size={18} /><span><span><b>{n.title}</b><small>{n.ago}</small></span><small>{n.text}</small></span>
          </button>
        ))}
      </div>
      <div className="rb-bigtime"><b>{clockOf(now)}</b><span>{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
      <div className="rb-monthhead"><b>{first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><Tool label="Month before" icon="chevron_left" size={17} onClick={() => setBy(by - 1)} /><Tool label="Month after" icon="chevron_right" size={17} onClick={() => setBy(by + 1)} /></div>
      <div className="rb-days">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <small key={d}>{d}</small>)}
        {Array.from({ length: days }, (_, i) => <span key={i} style={i === 0 ? { gridColumnStart: skip + 1 } : undefined} className={cx(by === 0 && i + 1 === now.getDate() && "today")}>{i + 1}</span>)}
      </div>
    </>
  );
}

function Clips({ bar: b }: Parts) {
  const [query, setQuery] = useState("");
  const list = b.copies.filter((c) => c.text.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="rb-starthead"><label className="rb-search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Search what you copied" aria-label="Search what you copied" autoComplete="off" /></label><Tool label="Forget everything" icon="delete" onClick={() => b.setCopies([])} /></div>
      <div className="rb-copies">
        {list.map((c) => (
          <div key={c.id}>
            <button type="button" onClick={() => { b.setPanel(null); b.setSay("On your PC this pastes it where you were writing."); }}>
              {c.picture ? <Cover song={songs.lowTide} size={92} /> : <span>{c.text}</span>}
              <small>{c.picture ? `${c.text}  ·  ` : ""}{c.from}  ·  {c.at}</small>
            </button>
            <Tool label="Forget this one" icon="dismiss" size={12} onClick={() => b.setCopies(b.copies.filter((x) => x !== c))} />
          </div>
        ))}
        {!list.length && <p>{b.copies.length ? "Nothing like that was copied." : "Nothing copied yet."}</p>}
      </div>
    </>
  );
}

/** Alt+Tab: every window, the one used last first. */
function Switcher({ bar: b }: Parts) {
  const { width } = useStage();
  const list = [...b.windows].reverse();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = box.current?.querySelectorAll("button");
    (cards?.[1] ?? cards?.[0])?.focus({ preventScroll: true });
  }, []);
  const card = width < 640 ? 190 : 240;
  return (
    <div
      className="rb-switch"
      ref={box}
      role="group"
      aria-label="Windows"
      style={{ width: "max-content", maxWidth: width - 24 }}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const cards = [...e.currentTarget.querySelectorAll("button")];
        cards[(cards.indexOf(document.activeElement as HTMLButtonElement) + by + cards.length) % cards.length]?.focus();
      }}
    >
      {list.map((w) => (
        <button key={w.id} type="button" onClick={() => { b.setPanel(null); b.raise(w.id); }}><span><AppTile app={w.app} size={16} />{w.title}</span><Small win={w} width={card} /></button>
      ))}
      {!list.length && <p>No windows are open.</p>}
    </div>
  );
}

// ---- the right button

function BarMenu({ bar: b, menu, room }: Parts & { menu: Menu; room: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.querySelector("button")?.focus({ preventScroll: true }), []);
  const { app } = menu;
  const own = b.windows.filter((w) => w.app === app);
  const pinned = !!app && b.pins.includes(app);
  const later = (what: string) => () => b.setSay(`On your PC this ${what}.`);
  type Row = [IconName, string, () => void] | null;
  const rows: Row[] = app
    ? [
        ...own.map((w): Row => ["window", w.title, () => b.raise(w.id)]),
        ...(own.length ? [null] : []),
        ["add", "New window", () => b.launch(app)],
        [pinned ? "pin_off" : "pin", pinned ? "Unpin from the bar" : "Pin to the bar", () => b.setPins(pinned ? b.pins.filter((x) => x !== app) : [...b.pins, app])],
        ...(own.length ? [["dismiss", own.length > 1 ? "Close all windows" : "Close window", () => own.forEach((w) => b.close(w.id))] as Row] : []),
      ]
    : [
        ["settings", "Rynbar settings", () => b.setSettings(true)],
        ["arrow_move", "Arrange the bar", () => b.arrangeNow(true)],
        ["window", "Replace the Windows taskbar", later("puts Rynbar in the place of the Windows taskbar, which comes back when Rynbar ends")],
        ["desktop_pulse", "Task Manager", later("opens Task Manager")],
        null,
        ["power", "Quit Rynbar", () => b.setGone(true)],
      ];
  return (
    <div
      ref={box}
      className="rb-pop rb-menu"
      role="menu"
      style={{ left: clamp(menu.x, 0, room - 262) }}
      onKeyDown={(e) => {
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const all = [...e.currentTarget.querySelectorAll("button")];
        all[(all.indexOf(document.activeElement as HTMLButtonElement) + by + all.length) % all.length]?.focus();
      }}
    >
      {rows.map((r, i) => r ? <button key={i} type="button" role="menuitem" onClick={() => { b.setMenu(null); r[2](); }}><Icon name={r[0]} size={16} /><span>{r[1]}</span></button> : <hr key={i} />)}
    </div>
  );
}

// ---- the settings

function Choices<T extends string>({ label, value, set, options }: { label: string; value: T | undefined; set: (v: T) => void; options: { id: T; name: string; about?: string; picture?: React.ReactNode }[] }) {
  return (
    <div className="rb-choices" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => set(o.id)}>
          {o.picture && <span className="pic">{o.picture}</span>}
          <b>{o.name}{value === o.id && <Icon name="checkmark_circle" filled size={13} />}</b>
          {o.about && <small>{o.about}</small>}
        </button>
      ))}
    </div>
  );
}

function Settings({ bar: b }: Parts) {
  const [page, setPage] = useState("Look");
  const zone = (piece: Piece) => b.plan.findIndex((z) => z.includes(piece));
  const preset = presets.find((x) => JSON.stringify(x.plan) === JSON.stringify(b.plan))?.id;
  const nav: [string, IconName][] = [["Look", "color"], ["Arrangement", "grid"], ["Quran", "book_open"]];
  return (
    <section className="rb-window rb-settings" aria-label="Rynbar settings">
      <nav>
        <span className="rb-settingsname"><span className="rb-start disc small"><Mark size={11} /></span>Rynbar</span>
        {nav.map(([name, icon]) => <button key={name} type="button" aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}><Icon name={icon} size={16} /><span>{name}</span></button>)}
      </nav>
      <Tool label="Close the settings" icon="dismiss" size={14} className="close" onClick={() => b.setSettings(false)} />
      <div className="rb-settingspage" key={page}>
        {page === "Look" && (
          <>
            <h4>Shape</h4>
            <Choices label="Shape" value={b.form} set={b.setForm} options={[
              { id: "islands", name: "Islands", about: "Every part on its own", picture: <span className="shape islands"><i /><i /><i /></span> },
              { id: "full", name: "One bar", about: "From edge to edge", picture: <span className="shape full"><i /></span> },
              { id: "dock", name: "Dock", about: "Short, in the middle", picture: <span className="shape dock"><i /></span> },
            ]} />
            <h4>Colours</h4>
            <Choices label="Colours" value={b.theme} set={b.setTheme} options={[{ id: "auto", name: "As Windows", about: "Here: as this page" }, { id: "light", name: "Light" }, { id: "dark", name: "Dark" }]} />
            <h4>Start button</h4>
            <Choices label="Start button" value={b.icon} set={b.setIcon} options={(["rynbar", "tiles", "round", "dots", "ring"] as const).map((id) => ({ id, name: { rynbar: "Rynbar", tiles: "Tiles", round: "Tiles, round", dots: "Dots", ring: "Ring" }[id], picture: <StartSign kind={id} /> }))} />
            <h4>While Code is idle</h4>
            <Choices label="While Code is idle" value={b.idle} set={b.setIdle} options={[{ id: "still", name: "Still" }, { id: "logo", name: "Only the logo" }, { id: "waves", name: "Waves" }, { id: "eyes", name: "Eyes" }, { id: "redraw", name: "Drawn anew" }, { id: "facts", name: "Useful bits" }]} />
          </>
        )}
        {page === "Arrangement" && (
          <>
            <h4>In the middle</h4>
            <Choices label="In the middle" value={preset} set={(id) => b.setPlan(presets.find((x) => x.id === id)!.plan)} options={presets.map(({ id, name, about }) => ({ id, name, about }))} />
            <h4>Each part</h4>
            <div className="rb-parts">
              {(Object.keys(pieceNames) as Piece[]).map((piece) => (
                <div key={piece}><span>{pieceNames[piece]}</span><span role="group" aria-label={pieceNames[piece]}>{["Left", "Middle", "Right"].map((name, i) => <button key={name} type="button" aria-pressed={zone(piece) === i} onClick={() => b.setPlan(put(b.plan, piece, i))}>{name}</button>)}</span></div>
              ))}
            </div>
            <button type="button" className="rb-drag" onClick={() => b.arrangeNow(true)}><Icon name="arrow_move" size={16} />Drag the parts on the bar</button>
          </>
        )}
        {page === "Quran" && (
          <>
            <h4>Quran</h4>
            <div className="rb-parts">
              <div><span>Quran in the panel<small>Off until you switch it on. In the program, until then nothing is loaded or asked for.</small></span><button type="button" role="switch" aria-checked={b.quran} aria-label="Quran in the panel" className="rb-switchbutton" onClick={() => b.setQuran(!b.quran)} /></div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ---- the desk

function Desk({ bar: b, dark }: { bar: Bar; dark: boolean }) {
  const { width } = useStage();
  const player = usePlayer([songs.lowTide, songs.paperBoats, songs.nightDrive], 73);
  const verses = useVerses();
  const p: Parts = { bar: b, dark, player, verses };
  const w = Math.min(560, width - 32);
  const shown = b.windows.filter((x) => !x.down);

  // a press beside a panel closes it
  useEffect(() => {
    const press = (e: PointerEvent) => {
      const at = e.target as Element;
      if (at.closest(".rb-pop, .rb-pill, .rb-switch, .rb-item, [data-keeps-open]")) {
        if (!at.closest(".rb-menu")) b.setMenu(null);
        return;
      }
      if (b.panel) b.setPanel(null);
      if (b.menu) b.setMenu(null);
    };
    document.addEventListener("pointerdown", press);
    return () => document.removeEventListener("pointerdown", press);
  });

  return (
    <div
      className="rb-all-of-it"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !(b.panel || b.menu || b.arranging || b.settings)) return;
        e.stopPropagation();
        if (b.panel || b.menu || b.arranging) b.arrangeNow(false);
        else b.setSettings(false);
      }}
    >
      <svg className="rb-wallpaper" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <circle className="sun" cx="880" cy="250" r="84" />
        <path className="far" d="M0 430C160 330 300 340 460 420S760 520 900 430 1120 360 1200 400V720H0Z" />
        <path className="mid" d="M0 540C200 450 380 470 600 540S1000 610 1200 510V720H0Z" />
        <path className="near" d="M0 640C260 560 480 600 700 640S1060 680 1200 620V720H0Z" />
      </svg>
      {shown.map((win, i) => {
        const place = win.id % 4;
        return (
          <section key={win.id} className={cx("rb-window", b.front?.id === win.id && "front")} aria-label={win.title} style={{ width: w, left: Math.max(16, (width - w) / 2 - 150 + place * 96 * Math.min(1, (width - w) / 400)), top: 40 + place * 30, zIndex: i + 1 }} onPointerDown={() => b.front?.id !== win.id && b.raise(win.id)}>
            <header><AppTile app={win.app} size={16} /><b>{win.title}</b><Tool label={`Minimise ${win.title}`} icon="subtract" size={14} onClick={() => b.lower(win.id)} /><Tool label={`Close ${win.title}`} icon="dismiss" size={14} onClick={() => b.close(win.id)} /></header>
            <div className="rb-face-of-window" style={{ height: (w * 320) / 520 }}><span style={{ transform: `scale(${w / 520})` }}><WindowFace app={win.app} /></span></div>
          </section>
        );
      })}
      {b.settings && <Settings {...p} />}
      {b.gone ? (
        <button type="button" className="rb-again" onClick={() => b.setGone(false)}>Rynbar has ended. Start it again</button>
      ) : (
        <BarView {...p} />
      )}
      <i className="rb-dim" style={{ opacity: Math.max(0, 0.7 - b.bright) * 0.75 }} />
    </div>
  );
}

export default function RynbarLive() {
  const page = usePageDark();
  const bar = useBar();
  const dark = bar.theme === "auto" ? page : bar.theme === "dark";
  return (
    <div className="lp-frame" style={springs}>
      <Stage least={480} full={1152} height={HEIGHT} className={cx("rb-desk", dark && "dark")}>
        <Desk bar={bar} dark={dark} />
      </Stage>
      <div className="lp-tray" data-keeps-open>
        <div className="lp-pick" role="group" aria-label="Shape of the bar">
          {([["islands", "Islands"], ["full", "One bar"], ["dock", "Dock"]] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={bar.form === id} onClick={() => bar.setForm(id)}>{name}</button>)}
        </div>
        <div className="lp-things" role="group" aria-label="Make something happen">
          <button type="button" aria-pressed={bar.arranging} onClick={() => bar.arrangeNow(!bar.arranging)}><Icon name="arrow_move" />Arrange the bar</button>
          <button type="button" disabled={bar.agent.step !== null} onClick={() => { bar.setPanel(null); bar.agent.ask("Water less on cool days"); }}><Icon name="bot" />An agent at work</button>
          <button type="button" onClick={() => bar.show("switch")}><Icon name="slide_multiple" />Alt+Tab</button>
          <button type="button" onClick={() => bar.show("clips")}><Icon name="clipboard_paste" />Win+V</button>
          <button type="button" onClick={() => bar.alert("Caps Lock", "keyboard_shift_uppercase")}><Icon name="keyboard_shift_uppercase" />Caps Lock</button>
          <button type="button" onClick={() => { bar.setPanel(null); bar.setSettings(!bar.settings); }}><Icon name="settings" />Settings</button>
        </div>
      </div>
      <p className="lp-say" role="status">{bar.say}</p>
    </div>
  );
}
