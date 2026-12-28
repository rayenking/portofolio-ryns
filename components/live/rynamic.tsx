"use client";

import { useEffect, useRef, useState } from "react";
import "./live.css";
import "./rynamic.css";
import { clamp, cx, Equalizer, Icon, mmss, Slider, springs, Stage, useEvery, useLater, useNow, usePageDark, useSize, useStage, Wash, type Flow, type Work } from "./kit";
import type { IconName } from "./icons";
import { markPath } from "./mark";
import { Arabic, Cover, songs, useAgent, usePlayer, useVerses, type ChatLine, type Player, type Verses } from "./samples";

/**
 * Rynamic in the browser: its island, drawn again from the sizes, colours and movements in the app's own source
 * (github.com/rayenking/rynamic, Sources/Rynamic). The content is made up, and nothing leaves the page.
 */

type Look = "flow" | "tiles" | "classic";
type Tab = "home" | "alerts" | "shelf" | "calendar" | "mirror" | "code" | "tools" | "settings";
type Mode = "idle" | "compact" | "detail" | "open";

const tabs: { id: Tab; icon: IconName | "webcam"; title: string }[] = [
  { id: "home", icon: "home", title: "Home" },
  { id: "alerts", icon: "alert", title: "Alerts" },
  { id: "shelf", icon: "mail_inbox", title: "Shelf" },
  { id: "calendar", icon: "calendar", title: "Calendar" },
  { id: "mirror", icon: "webcam", title: "Mirror" },
  { id: "code", icon: "code", title: "Code" },
  { id: "tools", icon: "grid", title: "Tools" },
  { id: "settings", icon: "settings", title: "Settings" },
];

// ---- colours

type Color = "page" | "santoryu" | "santoryu-light" | "reverse" | "system" | `#${string}`;
const presets: `#${string}`[] = ["#1c1c1e", "#f5f5f7", "#5e5ce6", "#0a84ff", "#30d158", "#ff9f0a", "#ff375f"];

type Ink = { bg: string; fg: string; accent: string | null; light: boolean; green: string; red: string; orange: string; blue: string; yellow: string };

/** The island's colours and, as in the app, its status colours: deeper on a light island so they stay readable. */
function inkOf(color: Color, darkDesk: boolean): Ink {
  const mode = color === "page" ? (darkDesk ? "santoryu" : "santoryu-light") : color;
  if (mode === "santoryu")
    return { bg: "#101812", fg: "#f2f0e8", accent: "#80b96a", light: false, green: "#80b96a", red: "#c96a72", orange: "#c7a45b", blue: "#97c7e0", yellow: "#c7a45b" };
  if (mode === "santoryu-light")
    return { bg: "#eeeae1", fg: "#19231b", accent: "#4f7a42", light: true, green: "#4f7a42", red: "#8e3b45", orange: "#98712d", blue: "#285f8a", yellow: "#98712d" };
  const bg = mode === "reverse" ? (darkDesk ? "#ffffff" : "#000000") : mode === "system" ? (darkDesk ? "#1c1c1e" : "#f5f5f7") : mode;
  const v = parseInt(bg.slice(1), 16);
  const light = (0.2126 * (v >> 16) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255)) / 255 > 0.6;
  return light
    ? { bg, fg: "#000000", accent: null, light, green: "#4c8a47", red: "#d70015", orange: "#c93400", blue: "#0040dd", yellow: "#a05a00" }
    : { bg, fg: "#ffffff", accent: null, light, green: "#6fae6a", red: "#ff453a", orange: "#ff9f0a", blue: "#0a84ff", yellow: "#ffd60a" };
}
const workTint = (work: Work, ink: Ink) =>
  work === "write" ? ink.green : { think: ["#7a4fb5", "#bf8cff"], read: ["#2f7fd0", "#4da3ff"], web: ["#1f8f93", "#3fc8c4"], edit: ["#b07a1e", "#e3b04b"], run: ["#b4552d", "#ff9466"] }[work][ink.light ? 0 : 1];

// ---- made-up content

type App = { name: string; icon: IconName; tint: string; from: string; to: string };
const apps = {
  messages: { name: "Messages", icon: "chat", tint: "#4fae58", from: "#74dd72", to: "#2fb441" },
  mail: { name: "Mail", icon: "mail", tint: "#2f7fd0", from: "#55b4fb", to: "#1b72e8" },
  reminders: { name: "Reminders", icon: "task_list_square_ltr", tint: "#b07a1e", from: "#f8c768", to: "#e9963a" },
} satisfies Record<string, App>;

type Note = { id: number; app: App; title: string; body: string; at: string; canReply?: boolean };
const firstNotes: Note[] = [
  { id: 1, app: apps.messages, title: "Alex", body: "On my way, 10 minutes. Can you grab us a table near the window?", at: "12.16", canReply: true },
  { id: 2, app: apps.messages, title: "Alex", body: "Lunch at 12? I found a new ramen place", at: "11.40", canReply: true },
  { id: 3, app: apps.mail, title: "Design Weekly", body: "Issue #42: Small details that make interfaces feel alive", at: "11.12" },
  { id: 4, app: apps.reminders, title: "Standup", body: "Starts in 5 minutes, Room 3", at: "9.25" },
];
const incoming = [
  { app: apps.messages, title: "Alex", body: "Got us the table by the window", canReply: true },
  { app: apps.messages, title: "Mira", body: "The prints came out well, want to see them tonight?", canReply: true },
  { app: apps.reminders, title: "Water the plants", body: "The two by the door" },
];

type Flash = { id: number; icon: IconName; title: string; detail?: string; tint: string; level: number; battery?: boolean; beat?: boolean };
type Call = { state: "incoming" | "ongoing"; since: number; muted: boolean };

const firstChat: ChatLine[] = [
  { kind: "you", text: "Add a dark mode toggle to the settings page" },
  { kind: "tool", name: "read", what: "src/SettingsView.swift", done: true },
  { kind: "tool", name: "edit", what: "src/SettingsView.swift", lines: [4, 1], done: true },
  { kind: "agent", text: "Done: Settings, Appearance now has a Dark mode toggle." },
];

const files = ["Trip plan.pdf", "Poster.png", "Seeds.csv"];

// ---- the island's state

function useIsland() {
  const [mode, setMode] = useState<Mode>("idle");
  const [tab, setTab] = useState<Tab>("home");
  const [look, setLook] = useState<Look>("flow");
  const [notch, setNotch] = useState(false);
  const [color, setColor] = useState<Color>("page");
  const [size, setSize] = useState({ width: 150, height: 26, logo: 11, tabs: 13 });
  const [idle, setIdle] = useState({ battery: true, clock: false, date: false, count: false });
  const [quran, setQuran] = useState(false);
  const [home, setHome] = useState<"timer" | "music" | "quran">("music");
  const [hover, setHover] = useState(false);
  const [used, setUsed] = useState(false);

  const [notes, setNotes] = useState(firstNotes);
  const [note, setNote] = useState<Note | null>(null);
  const [peek, setPeek] = useState<Note | null>(null);
  const [replying, setReplying] = useState(false);
  const [replied, setReplied] = useState(false);
  const [shelf, setShelf] = useState<string[]>([]);
  const [volume, setVolume] = useState(0.44);
  const [muted, setMuted] = useState(false);
  const [bright, setBright] = useState(0.72);
  const [hud, setHud] = useState(false);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [charging, setCharging] = useState(false);
  const [call, setCall] = useState<Call | null>(null);
  const [recording, setRecording] = useState<number | null>(null);
  const [timer, setTimer] = useState<{ total: number; left: number; paused: boolean } | null>(null);
  const agent = useAgent({
    file: "Colors.swift",
    path: "src/theme/Colors.swift",
    command: "swift build",
    chat: firstChat,
    notes: "On your Mac this answer comes from OpenCode or Claude Code; here it is written into the page.",
  });
  const [asleep, setAsleep] = useState(false);
  const [shot, setShot] = useState(0);
  /** said under the desk, for the few things only a Mac can do */
  const [say, setSay] = useState("");

  const serial = useRef(100);
  const laterMode = useLater();
  const laterFlash = useLater();
  const laterHud = useLater();
  const laterShot = useLater();

  const alert = (f: Omit<Flash, "id">, ms = 3400) => {
    setFlash({ ...f, id: ++serial.current });
    laterFlash(ms, () => setFlash(null));
  };
  const close = () => {
    setMode("idle");
    setReplying(false);
    setReplied(false);
    setPeek(null);
  };
  const open = (to?: Tab) => {
    laterMode(0, () => {});
    setUsed(true);
    if (to) setTab(to);
    setMode("open");
  };
  const show = (n: Note, withReply = false) => {
    laterMode(0, () => {});
    setNote(n);
    setReplied(false);
    setReplying(withReply);
    setMode("detail");
  };

  const showHud = () => {
    setHud(true);
    laterHud(1600, () => setHud(false));
  };

  // a new message stays for five seconds, unless the pointer is on it
  useEffect(() => {
    if (mode === "compact" && !hover) laterMode(5000, () => setMode("idle"));
    else laterMode(0, () => {});
  }, [mode, note, hover, laterMode]);

  useEvery(250, !!timer && !timer.paused, () => {
    if (!timer) return;
    if (timer.left > 0.25) return setTimer({ ...timer, left: timer.left - 0.25 });
    setTimer(null);
    setHome("music");
    alert({ icon: "timer", title: "Timer done", detail: mmss(timer.total), tint: "#ff9f0a", level: 1, beat: true }, 6000);
  });

  return {
    mode, tab, look, notch, color, size, idle, quran, home, hover, used, notes, note, peek, replying, replied, shelf, volume, muted, bright, hud, flash,
    charging, call, recording, timer, agent, asleep, shot, say,
    setTab, setLook, setNotch, setColor, setSize, setIdle, setHome, setHover, setPeek, setReplying, setShelf, setBright, setCall, setAsleep, setSay,
    alert, close, open, show,
    setQuran: (on: boolean) => {
      setQuran(on);
      setHome(on ? "quran" : "music");
    },
    setVolume: (v: number) => {
      setMuted(false);
      setVolume(v);
    },
    toggleMute: () => setMuted((m) => !m),
    louder: () => {
      setMuted(false);
      setVolume((v) => (v > 0.9 ? 0.2 : clamp(v + 0.16)));
      showHud();
    },
    receive: () => {
      const id = ++serial.current;
      const next: Note = { ...incoming[id % incoming.length], id, at: "now" };
      setNotes((all) => [next, ...all].slice(0, 9));
      if (mode === "open") return setPeek(next);
      setUsed(true);
      setNote(next);
      setReplied(false);
      setReplying(false);
      setMode("compact");
    },
    remove: (ids: number[]) => setNotes((all) => all.filter((n) => !ids.includes(n.id))),
    sendReply: () => {
      setReplied(true);
      setReplying(false);
      laterMode(1300, close);
    },
    plug: () => {
      setCharging(!charging);
      alert({ icon: "flash", title: charging ? "Unplugged" : "Charging", detail: "82%", battery: true, tint: charging ? "" : "green", level: 0.82 });
    },
    startTimer: (total: number) => {
      setTimer({ total, left: total, paused: false });
      setHome("timer");
    },
    pauseTimer: () => setTimer((t) => t && { ...t, paused: !t.paused }),
    stopTimer: () => {
      setTimer(null);
      setHome("music");
    },
    record: () => {
      if (recording === null) return setRecording(Date.now());
      setRecording(null);
      alert({ icon: "checkmark_circle", title: "Recording saved", tint: "green", level: 1 });
    },
    capture: () => {
      close();
      laterShot(450, () => {
        setShot((n) => n + 1);
        setSay("On your Mac this saves a screenshot, copies it, or both.");
      });
    },
  };
}
type Island = ReturnType<typeof useIsland>;

type Parts = { island: Island; ink: Ink; player: Player; verses: Verses };

// ---- the pill

function Logo({ ink, size }: { ink: Ink; size: number }) {
  if (!ink.accent)
    return (
      <svg viewBox="0 0 1000 1000" width={size} height={size} aria-hidden>
        <path fill="currentColor" d={markPath} />
      </svg>
    );
  // the logo in the colours of Santoryu: three slashes for the stem and a gold blade in the leg
  return (
    <svg viewBox="165 316 863 646" width={(size * 863) / 646} height={size} aria-hidden>
      <path fill="currentColor" d="M285 316H820C950 316 1028 410 1028 520C1028 640 950 705 835 720L1015 962H803L637 730L708 608H790C842 608 870 570 870 520C870 478 842 450 805 450H385Z" />
      <path fill="#c49a4a" d="M762 720C840 800 910 890 965 962H928C880 880 810 780 762 720Z" />
      <path stroke={ink.accent} strokeWidth="62" strokeLinecap="round" d="M198 930 470 500M318 930 590 500M438 930 710 500" />
    </svg>
  );
}

function Battery({ percent, charging, ink, scale = 1 }: { percent: number; charging: boolean; ink: Ink; scale?: number }) {
  return (
    <span className="ry-battery" style={{ fontSize: scale * 10, color: charging ? ink.green : undefined }} aria-hidden>
      <span>
        <i style={{ width: `${percent}%` }} />
        {charging && <Icon name="flash" filled size={9 * scale} />}
      </span>
      <b />
    </span>
  );
}

function Ring({ value, color, size = 13, width = 2, children }: { value: number; color: string; size?: number; width?: number; children?: React.ReactNode }) {
  const r = (size - width) / 2;
  const round = 2 * Math.PI * r;
  return (
    <span className="ry-ring" style={{ width: size, height: size, color }}>
      <svg width={size} height={size} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={width} opacity={0.25} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeDasharray={`${round * value} ${round}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {children}
    </span>
  );
}

function AppIcon({ app, size }: { app: App; size: number }) {
  return (
    <span className="ry-app" style={{ width: size, height: size, borderRadius: size * 0.24, background: `linear-gradient(${app.from}, ${app.to})` }}>
      <Icon name={app.icon} filled size={size * 0.62} />
    </span>
  );
}

/** Seconds since a moment, renewed while it shows. */
function Since({ at }: { at: number }) {
  const [, tick] = useState(0);
  useEvery(500, true, () => tick((n) => n + 1));
  return <>{mmss((Date.now() - at) / 1000)}</>;
}

/** What the pill shows now, in the order of the app: a level, an alert, a question, a recording, a call, a timer, work, the Quran, music. */
function pillOf({ island: s, ink, player, verses }: Parts, now: Date): { id: string; flow?: Flow; width?: number; row: React.ReactNode; press?: string } {
  const bare = s.look === "tiles";
  if (s.call?.state === "incoming")
    return {
      id: "ring",
      flow: { kind: "beat", tint: ink.green },
      row: (
        <div className={cx("ry-ringing", s.hover && "wide")}>
          <AppIcon app={apps.messages} size={s.hover ? 26 : 15} />
          <span>
            <b>Alex</b>
            {s.hover && <small>Voice call</small>}
          </span>
          {s.hover ? (
            <span className="ry-callbuttons">
              <Round label="Decline" icon="call_end" fill="#ff453a" onClick={() => s.setCall(null)} />
              <Round label="Accept" icon="call" fill={ink.green} onClick={() => s.setCall({ state: "ongoing", since: Date.now(), muted: false })} />
            </span>
          ) : (
            <span style={{ color: ink.green }} className="ry-pulse">
              <Icon name="call" filled size={12} />
            </span>
          )}
        </div>
      ),
    };
  if (s.hud) {
    const value = s.muted ? 0 : s.volume;
    return {
      id: "hud",
      width: 200,
      flow: { kind: "level", value, tint: ink.blue },
      row: (
        <>
          <Icon name={speaker(s)} filled size={14} />
          <span className="grow">Volume</span>
          <span>{Math.round(value * 100)}%</span>
        </>
      ),
    };
  }
  if (s.flash) {
    const f = s.flash;
    const tint = f.tint === "green" ? ink.green : f.tint || ink.fg;
    return {
      id: `flash${f.id}`,
      flow: f.beat ? { kind: "beat", tint } : { kind: "level", value: f.level, tint, strength: f.tint ? 1 : 0.6 },
      row: (
        <>
          <span style={{ color: tint }}>
            <Icon name={f.icon} filled size={13} />
          </span>
          <span className="grow">{f.title}</span>
          {f.battery && <Battery percent={82} charging={!!f.tint} ink={ink} />}
          {f.detail && <span>{f.detail}</span>}
          {f.icon === "keyboard_shift_uppercase" && <Icon name="lock_closed" filled size={11} />}
        </>
      ),
    };
  }
  if (s.agent.step === "ask")
    return {
      id: "ask",
      press: "code",
      flow: { kind: "beat", tint: ink.orange },
      row: (
        <>
          <span style={{ color: ink.orange }}>
            <Icon name="warning" filled size={13} />
          </span>
          {s.hover ? (
            <>
              <span className="grow">Run swift build</span>
              <button type="button" className="ry-mini" onClick={() => s.agent.answer(false)}>Deny</button>
              <button type="button" className="ry-mini" onClick={() => s.agent.answer(true)}>Allow</button>
            </>
          ) : (
            <>
              <span className="grow">OpenCode</span>
              <span style={{ color: ink.orange }}>Needs permission</span>
            </>
          )}
        </>
      ),
    };
  if (s.recording !== null)
    return {
      id: "rec",
      width: 200,
      flow: bare ? undefined : { kind: "level", value: 1, tint: ink.red, strength: 0.7 },
      row: (
        <>
          <i className="ry-dot" />
          <span className="grow">Recording</span>
          <span className="ry-red"><Since at={s.recording} /></span>
          <button type="button" className="ry-red ry-plain" aria-label="Stop recording" onClick={s.record}>
            <Icon name="record_stop" filled size={14} />
          </button>
        </>
      ),
    };
  if (s.call) {
    const call = s.call;
    return {
      id: "call",
      flow: bare ? undefined : { kind: "level", value: call.muted ? 0 : 1, tint: ink.green, strength: 0.8 },
      row: (
        <div className={cx("ry-call", s.hover && "wide")}>
          <span className="ry-callrow">
            <AppIcon app={apps.messages} size={s.hover ? 18 : 15} />
            <span style={{ color: ink.green }}><Equalizer on={!call.muted} /></span>
            <span className="grow">Alex</span>
            <span style={{ color: ink.green }}><Since at={call.since} /></span>
          </span>
          {s.hover && (
            <span className="ry-callbuttons left">
              <Round label={call.muted ? "Unmute" : "Mute"} icon={call.muted ? "mic_off" : "mic"} fill={call.muted ? "#ff453a" : "var(--f16)"} ink={call.muted ? "#fff" : "var(--fg)"} onClick={() => s.setCall({ ...call, muted: !call.muted })} />
              <Round label="End call" icon="call_end" fill="#ff453a" onClick={() => s.setCall(null)} />
            </span>
          )}
        </div>
      ),
    };
  }
  if (s.timer) {
    const color = s.look === "flow" ? ink.fg : ink.accent && ink.light ? "#c9781a" : "#ff9f0a";
    return {
      id: "timer",
      flow: bare ? undefined : { kind: "level", value: s.timer.left / s.timer.total, tint: "#ff9f0a", strength: 1.2, creeps: true },
      row: (
        <>
          <Ring value={s.timer.left / s.timer.total} color={color} />
          <span className="grow" />
          <span className="ry-time" style={{ color }}>{mmss(Math.ceil(s.timer.left))}</span>
        </>
      ),
    };
  }
  if (s.agent.step) {
    const { work, text } = s.agent.step;
    return {
      id: `agent-${work}`,
      press: "code",
      flow: bare ? undefined : { kind: "work", work, tint: workTint(work, ink) },
      row: (
        <>
          <WorkSign work={work} />
          <span className="grow">{text}</span>
          <span className="ry-soft"><Since at={s.agent.since} /></span>
        </>
      ),
    };
  }
  if (s.quran && verses.word !== null)
    return {
      id: "quran",
      width: 230,
      flow: bare ? undefined : { kind: "level", value: (verses.word + 1) / verses.words.length, tint: ink.green, pulse: verses.index },
      row: (
        <>
          <span style={{ color: ink.green }}><Icon name="book_open" filled size={13} /></span>
          <span className="grow lp-arabic center" dir="rtl" lang="ar">{verses.words[verses.word]}</span>
          <span style={{ color: ink.green }}><Equalizer on /></span>
        </>
      ),
    };
  if (player.playing)
    return {
      id: `music-${player.song.title}`,
      width: 210,
      flow: bare ? undefined : { kind: "level", value: player.level, tint: ink.light ? player.song.light : player.song.dark, creeps: true, pulse: player.song.title },
      row: (
        <>
          <Cover song={player.song} size={16} />
          <span className="grow center ry-soft">{player.song.title}</span>
          <Equalizer on />
        </>
      ),
    };
  const showBattery = s.idle.battery || s.hover;
  return {
    id: "idle",
    width: s.size.width,
    flow: { kind: "level", value: s.hover || s.charging ? 0.82 : 0, tint: s.charging ? ink.green : ink.fg, strength: s.hover ? 0.7 : 0.55 },
    row: (
      <>
        {s.size.logo > 0 && <Logo ink={ink} size={s.size.logo} />}
        <span className="grow" />
        {s.idle.count && s.notes.length > 0 && <span className="ry-count">{s.notes.length}</span>}
        {s.idle.date && <span className="ry-soft">{now.toLocaleDateString("en", { weekday: "short", day: "numeric" })}</span>}
        {s.idle.clock && <span>{clock(now)}</span>}
        {showBattery && (
          <>
            {s.hover && <span>82%</span>}
            <Battery percent={82} charging={s.charging} ink={ink} />
          </>
        )}
      </>
    ),
  };
}

const clock = (now: Date) => `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
const speaker = (s: Island): IconName => (s.muted || s.volume === 0 ? "speaker_mute" : s.volume < 0.34 ? "speaker_0" : s.volume < 0.67 ? "speaker_1" : "speaker_2");

function WorkSign({ work }: { work: Work }) {
  if (work === "read")
    return (
      <span className="ry-eyes" aria-hidden>
        <i />
        <i />
      </span>
    );
  if (work === "write") return <span className="ry-dots" aria-hidden><i /><i /><i /></span>;
  return <Icon name={{ think: "brain", edit: "edit", run: "chevron_right", web: "globe" }[work] as IconName} filled size={13} />;
}

function Round({ label, icon, fill, ink = "#fff", size = 30, onClick }: { label: string; icon: IconName; fill: string; ink?: string; size?: number; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className="ry-round" style={{ width: size, height: size, background: fill, color: ink }} onClick={onClick}>
      <Icon name={icon} filled size={size * 0.47} />
    </button>
  );
}

function Bare({ label, icon, size = 14, filled = true, onClick }: { label: string; icon: IconName; size?: number; filled?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className="ry-bare" onClick={onClick}>
      <Icon name={icon} filled={filled} size={size + 3} />
    </button>
  );
}

// ---- a notification

function Compact({ island: s, ink, note }: Parts & { note: Note }) {
  return (
    <div className="ry-compact">
      {s.look === "flow" && <Wash flow={{ kind: "level", value: 1, tint: note.app.tint, strength: 0.6, bold: true, pulse: note.id }} />}
      <button type="button" className="ry-cover" aria-label={`Open the message from ${note.title}`} onClick={() => s.show(note)} />
      <AppIcon app={note.app} size={40} />
      <div className="ry-lines">
        <div className="ry-between">
          <b>{note.title}</b>
          {s.hover ? (
            <button type="button" aria-label="Close" className="ry-x" onClick={s.close}><Icon name="dismiss" size={11} filled /></button>
          ) : (
            <small style={{ color: `color-mix(in srgb, ${ink.fg} 62%, transparent)` }}>{note.app.name}</small>
          )}
        </div>
        <p>{note.body}</p>
      </div>
    </div>
  );
}

function Detail({ island: s, note }: Parts & { note: Note }) {
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (s.replying) field.current?.focus({ preventScroll: true });
  }, [s.replying]);
  return (
    <div className="ry-detail">
      {s.look === "flow" && <Wash flow={{ kind: "level", value: 1, tint: note.app.tint, strength: 0.6, bold: true, pulse: note.id }} />}
      <div className="ry-row">
        <AppIcon app={note.app} size={32} />
        <b className="grow">{note.title}</b>
        <small>{note.app.name}</small>
      </div>
      <p>{note.body}</p>
      {s.replying && (
        <form
          className="ry-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) s.sendReply();
          }}
        >
          <input ref={field} value={text} onChange={(e) => setText(e.currentTarget.value)} placeholder="Reply…" aria-label={`Reply to ${note.title}`} className="ry-field" autoComplete="off" />
          <button type="submit" aria-label="Send" className="ry-send" disabled={!text.trim()}><Icon name="arrow_up" filled size={14} /></button>
        </form>
      )}
      {s.replied && <small>Sent. In this preview it goes nowhere.</small>}
      <div className="ry-row">
        <Chip icon="open" onClick={() => { s.close(); s.setSay(`On your Mac this opens ${note.app.name} at the message.`); }}>Open</Chip>
        {note.canReply && !s.replying && !s.replied && <Chip icon="arrow_reply" onClick={() => s.setReplying(true)}>Reply</Chip>}
        <span className="grow" />
        <Chip icon="dismiss" onClick={s.close}>Close</Chip>
      </div>
    </div>
  );
}

function Chip({ icon, children, onClick }: { icon: IconName; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="ry-chip" onClick={onClick}>
      <Icon name={icon} size={14} />
      {children}
    </button>
  );
}

// ---- the open island

function Open(p: Parts) {
  const { island: s, ink } = p;
  const [level, setLevel] = useState<"volume" | "brightness" | null>(null);
  const later = useLater();
  const { hover } = s;
  // the slider goes away a moment after the pointer has left
  useEffect(() => {
    if (level && !hover) later(1500, () => setLevel(null));
    else later(0, () => {});
  }, [level, hover, s.volume, s.bright, later]);

  if (level) {
    const loud = level === "volume";
    const value = loud ? (s.muted ? 0 : s.volume) : s.bright;
    return (
      <div className="ry-level">
        <Wash flow={{ kind: "level", value, tint: loud ? ink.blue : ink.yellow, strength: 1.4 }} />
        <Slider label={loud ? "Volume" : "Brightness"} value={value} set={loud ? s.setVolume : s.setBright} className="ry-fillall" />
        <button type="button" className="ry-sys" aria-label={`Close ${level}`} onClick={() => setLevel(null)}><Icon name={loud ? speaker(s) : "weather_sunny"} filled size={15} /></button>
        <span className="grow">{loud ? (s.muted ? "Muted" : "Volume") : "Brightness"}</span>
        <span>{Math.round(value * 100)}%</span>
        <button type="button" className="ry-sys" aria-label={loud ? "Brightness" : "Volume"} onClick={() => setLevel(loud ? "brightness" : "volume")}><Icon name={loud ? "weather_sunny" : speaker(s)} filled size={15} /></button>
      </div>
    );
  }

  const system = (
    <>
      <button type="button" className="ry-sys" aria-label="Volume" title="Volume" onClick={() => setLevel("volume")}><Icon name={speaker(s)} filled size={15} /></button>
      <button type="button" className="ry-sys" aria-label="Brightness" title="Brightness" onClick={() => setLevel("brightness")}><Icon name="weather_sunny" filled size={15} /></button>
      <span className="ry-percent">82%</span>
      <Battery percent={82} charging={s.charging} ink={ink} scale={1.15} />
    </>
  );
  const bar = (
    <nav className="ry-tabs" aria-label="Tabs of the island" style={{ "--tab": `${s.size.tabs}px` } as React.CSSProperties}>
      {tabs.map((t) => (
        <button key={t.id} type="button" aria-label={t.title} title={t.title} aria-current={s.tab === t.id ? "page" : undefined} onClick={() => s.setTab(t.id)}>
          <Icon name={t.icon} size={s.size.tabs + 4} />
          {s.look === "flow" && s.tab === t.id && <span>{t.title}</span>}
        </button>
      ))}
    </nav>
  );
  const page = <div className="ry-page" key={s.tab}><Page {...p} /></div>;
  const extras = (
    <>
      {s.peek && <Peek island={s} note={s.peek} />}
      {(s.recording !== null || (s.timer && (s.tab !== "home" || s.look === "classic"))) && <Card {...p} />}
    </>
  );

  if (s.look === "tiles")
    return (
      <div className="ry-open tiles">
        {extras}
        {page}
        {bar}
      </div>
    );
  if (s.look === "classic")
    return (
      <div className="ry-open classic">
        <div className="ry-head">
          <span className="ry-name"><Logo ink={ink} size={11} />ynamic</span>
          <span className="grow" />
          {system}
        </div>
        {extras}
        <div className="ry-row">
          {bar}
          <span className="grow" />
          {s.tab === "alerts" && s.notes.length > 0 && <button type="button" className="ry-clear" onClick={() => s.remove(s.notes.map((n) => n.id))}>Clear</button>}
          <Bare label="Capture area" icon="scan_camera" size={13} filled={false} onClick={s.capture} />
          <Bare label={s.recording === null ? "Record screen" : "Stop recording"} icon={s.recording === null ? "record" : "record_stop"} size={13} filled={s.recording !== null} onClick={() => { if (s.recording === null) s.close(); s.record(); }} />
        </div>
        {page}
      </div>
    );
  return (
    <div className="ry-open flow">
      <Backdrop {...p} />
      <div className="ry-head">
        {bar}
        <span className="grow" />
        {system}
      </div>
      {extras}
      {page}
    </div>
  );
}

/** Flow: the colour behind the open island. On the song it is also the place to seek. */
function Backdrop({ island: s, ink, player, verses }: Parts) {
  if (s.tab === "alerts" && s.notes[0]) return <Wash flow={{ kind: "level", value: 1, tint: s.notes[0].app.tint, strength: 0.6, bold: true, pulse: s.notes[0].id }} />;
  if (s.tab !== "home") return null;
  if (s.home === "timer" && s.timer) return <Wash flow={{ kind: "level", value: s.timer.left / s.timer.total, tint: "#ff9f0a", strength: 1.5, bold: true, creeps: true }} />;
  if (s.home === "quran" && s.quran)
    return <Wash flow={{ kind: "level", value: verses.word === null ? 1 : (verses.word + 1) / verses.words.length, tint: ink.green, strength: verses.word === null ? 0.5 : 1, bold: true, pulse: verses.index }} />;
  return (
    <>
      <Wash flow={{ kind: "level", value: player.level, tint: ink.light ? player.song.light : player.song.dark, bold: true, creeps: true, pulse: player.song.title }} />
      <Slider label="Place in the song" value={player.level} set={player.seek} slop={8} said={`${mmss(player.at)} of ${mmss(player.song.seconds)}`} className="ry-fillall" />
    </>
  );
}

function Peek({ island: s, note }: { island: Island; note: Note }) {
  return (
    <div className="ry-peek">
      <button type="button" className="ry-cover" aria-label={`Open the message from ${note.title}`} onClick={() => { s.setPeek(null); s.show(note); }} />
      <AppIcon app={note.app} size={22} />
      <div className="ry-lines">
        <span><b>{note.title}</b> <small>{note.app.name}</small></span>
        <p>{note.body}</p>
      </div>
      <button type="button" aria-label="Dismiss" className="ry-x" onClick={() => s.setPeek(null)}><Icon name="dismiss" filled size={10} /></button>
    </div>
  );
}

/** A running timer or recording, above the page. */
function Card({ island: s }: Parts) {
  return (
    <div className="ry-card">
      {s.recording !== null && (
        <div className="ry-row">
          <i className="ry-dot" />
          <div className="ry-lines grow"><b className="ry-red"><Since at={s.recording} /></b><b>Recording screen</b></div>
          <Round label="Stop recording" icon="stop" fill="rgb(255 69 58 / .2)" ink="#ff453a" size={44} onClick={s.record} />
        </div>
      )}
      {s.timer && (
        <div className="ry-row ry-orange">
          <Round label={s.timer.paused ? "Resume" : "Pause"} icon={s.timer.paused ? "play" : "pause"} fill="rgb(255 159 10 / .2)" ink="currentColor" size={44} onClick={s.pauseTimer} />
          <Round label="Stop timer" icon="dismiss" fill="var(--f16)" ink="var(--fg)" size={44} onClick={s.stopTimer} />
          <span className="grow" />
          <span className="ry-timername">Timer</span>
          <span className="ry-timerbig">{mmss(Math.ceil(s.timer.left))}</span>
        </div>
      )}
    </div>
  );
}

function Page(p: Parts) {
  switch (p.island.tab) {
    case "home": return p.island.look === "tiles" ? <TilesHome {...p} /> : <Home {...p} />;
    case "alerts": return <Alerts {...p} />;
    case "shelf": return <Shelf {...p} />;
    case "calendar": return <Week />;
    case "mirror": return <Mirror />;
    case "code": return <Code {...p} />;
    case "tools": return <Tools {...p} />;
    case "settings": return <Settings {...p} />;
  }
}

// ---- Home

function Home({ island: s, player, verses }: Parts) {
  const classic = s.look === "classic";
  const now = s.home === "timer" && s.timer && !classic ? "timer" : s.home === "quran" && s.quran ? "quran" : "music";
  const dots = [...(s.timer && !classic ? (["timer"] as const) : []), "music" as const, ...(s.quran ? (["quran"] as const) : [])];
  return (
    <div className="ry-home">
      {now === "timer" && s.timer && (
        <div className="ry-row ry-flowtimer">
          <span className="grow">{mmss(Math.ceil(s.timer.left))}</span>
          <Round label={s.timer.paused ? "Resume" : "Pause"} icon={s.timer.paused ? "play" : "pause"} fill="var(--fg)" ink="var(--bg)" size={44} onClick={s.pauseTimer} />
          <Round label="Stop timer" icon="dismiss" fill="var(--f16)" ink="var(--fg)" size={44} onClick={s.stopTimer} />
        </div>
      )}
      {now === "music" &&
        (classic ? (
          <div className="ry-song classic">
            <Cover song={player.song} size={76} />
            <div className="ry-lines">
              <b>{player.song.title}</b>
              <small>{player.song.artist}</small>
              <Slider label="Place in the song" value={player.level} set={player.seek} said={`${mmss(player.at)} of ${mmss(player.song.seconds)}`} className="ry-line">
                <i style={{ width: `${player.level * 100}%` }} />
              </Slider>
              <div className="ry-between ry-times"><span>{mmss(player.at)}</span><span>{mmss(player.song.seconds)}</span></div>
              <div className="ry-row center">
                <Bare label="Previous" icon="rewind" onClick={player.previous} />
                <Bare label={player.playing ? "Pause" : "Play"} icon={player.playing ? "pause" : "play"} size={19} onClick={player.toggle} />
                <Bare label="Next" icon="fast_forward" onClick={player.next} />
              </div>
            </div>
          </div>
        ) : (
          <div className="ry-song">
            <Cover song={player.song} size={98} />
            <div className="ry-lines">
              <b>{player.song.title}</b>
              <small>{player.song.artist}</small>
              <div className="ry-row">
                <Bare label="Previous" icon="rewind" size={16} onClick={player.previous} />
                <Round label={player.playing ? "Pause" : "Play"} icon={player.playing ? "pause" : "play"} fill="var(--fg)" ink="var(--bg)" size={38} onClick={player.toggle} />
                <Bare label="Next" icon="fast_forward" size={16} onClick={player.next} />
                <span className="grow" />
                <span className="ry-at">{mmss(player.at)} / {mmss(player.song.seconds)}</span>
              </div>
            </div>
          </div>
        ))}
      {now === "quran" && (
        <div className="ry-verse">
          <Arabic words={verses.words} word={verses.word} size={26} />
          <p lang="id">{verses.meaning}</p>
          <div className="ry-row">
            <Round label={verses.word === null ? "Recite (without sound here)" : "Pause"} icon={verses.word === null ? "play" : "pause"} fill="var(--fg)" ink="var(--bg)" size={34} onClick={() => { if (verses.word === null) s.setSay("In the app you hear one of 16 reciters. This page has no sound, so only the words light up."); verses.toggle(); }} />
            <b className="grow">{verses.name}</b>
            <Bare label="Another verse" icon="arrow_clockwise" size={13} onClick={() => verses.go(verses.index + 1)} />
          </div>
        </div>
      )}
      {dots.length > 1 && (
        <div className="ry-pages">
          {dots.map((d) => (
            <button key={d} type="button" aria-label={{ timer: "Timer", music: "Now playing", quran: "Quran" }[d]} aria-pressed={now === d} onClick={() => s.setHome(d)} />
          ))}
        </div>
      )}
    </div>
  );
}

function LevelTile({ label, icon, value, tint, set, press }: { label: string; icon: IconName; value: number; tint: string; set?: (v: number) => void; press?: () => void }) {
  const inside = (
    <>
      <i style={{ height: `${value * 100}%`, background: `color-mix(in srgb, ${tint} 50%, transparent)` }} />
      <span className="ry-tilelabel">{press ? <button type="button" aria-label={value ? "Mute" : "Unmute"} onPointerDown={(e) => e.stopPropagation()} onClick={press}><Icon name={icon} filled size={17} /></button> : <Icon name={icon} filled size={17} />}<b>{Math.round(value * 100)}%</b></span>
    </>
  );
  return set ? <Slider upright label={label} value={value} set={set} className="ry-tile level">{inside}</Slider> : <div className="ry-tile level" aria-label={label}>{inside}</div>;
}

function TilesHome({ island: s, ink, player, verses }: Parts) {
  const now = useNow();
  const loud = s.muted ? 0 : s.volume;
  return (
    <div className={cx("ry-tiles", !s.quran && "noverse")}>
      <div className="ry-tile song" style={{ background: player.song.solid }}>
        <div className="ry-row">
          <Cover song={player.song} size={42} />
          <span className="grow" />
          <Bare label={player.playing ? "Pause" : "Play"} icon={player.playing ? "pause" : "play"} size={17} onClick={player.toggle} />
          <Bare label="Next" icon="fast_forward" size={14} onClick={player.next} />
        </div>
        <div className="ry-lines"><b>{player.song.title}</b><small>{player.song.artist}</small></div>
      </div>
      {s.timer ? (
        <div className="ry-tile timer">
          <div className="ry-between">
            <Bare label={s.timer.paused ? "Resume" : "Pause"} icon={s.timer.paused ? "play" : "pause"} onClick={s.pauseTimer} />
            <Bare label="Stop timer" icon="dismiss" size={12} onClick={s.stopTimer} />
          </div>
          <div className="ry-lines"><b className="big">{mmss(Math.ceil(s.timer.left))}</b><small>Timer</small></div>
        </div>
      ) : (
        <LevelTile label="Battery" icon={s.charging ? "flash" : "battery_7"} value={0.82} tint={s.charging ? ink.green : `color-mix(in srgb, ${ink.fg} 70%, transparent)`} />
      )}
      <button type="button" className="ry-tile date" onClick={() => s.setTab("calendar")}>
        <small>{now.toLocaleDateString("en", { weekday: "long" })}</small>
        <b>{now.getDate()}</b>
        <span>{now.toLocaleDateString("en", { month: "long" })}</span>
      </button>
      {s.quran && (
        <div className="ry-tile verse">
          <Arabic words={verses.words} word={null} size={18} />
          <div className="ry-row">
            <b className="grow">{verses.name}</b>
            <Bare label="Another verse" icon="arrow_clockwise" size={11} onClick={() => verses.go(verses.index + 1)} />
            <Bare label={verses.word === null ? "Recite (without sound here)" : "Pause"} icon={verses.word === null ? "play" : "pause"} onClick={verses.toggle} />
          </div>
        </div>
      )}
      <LevelTile label="Volume" icon={speaker(s)} value={loud} tint={ink.blue} set={s.setVolume} press={s.toggleMute} />
      <LevelTile label="Brightness" icon="weather_sunny" value={s.bright} tint={ink.yellow} set={s.setBright} />
    </div>
  );
}

// ---- Alerts

function Alerts({ island: s }: Parts) {
  const [open, setOpen] = useState<string | null>(null);
  const stacks = new Map<string, Note[]>();
  for (const n of s.notes) stacks.set(n.app.name + n.title, [...(stacks.get(n.app.name + n.title) ?? []), n]);
  const all = [...stacks];
  if (!all.length)
    return (
      <div className="ry-empty">
        <Icon name="alert" size={22} />
        <b>No notifications</b>
        <span>New ones show here for a while.</span>
      </div>
    );
  const row = (n: Note, count: number, lead: boolean, ids: number[], press: () => void) => (
    <div key={n.id} className={cx("ry-note", lead && s.look !== "classic" && "lead", count > 1 && "stack")} style={lead && s.look === "tiles" ? { background: n.app.tint, color: "#fff" } : undefined}>
      <button type="button" className="ry-cover" aria-label={count > 1 ? `Show ${count} messages from ${n.title}` : `Open ${n.title}`} onClick={press} />
      <AppIcon app={n.app} size={s.look === "classic" ? 26 : lead ? 42 : 30} />
      <div className="ry-lines">
        <span><b>{n.title}</b>{count > 1 && <em>{count}</em>}</span>
        <p>{n.body}</p>
      </div>
      <span className="ry-when">{n.at}</span>
      <button type="button" className="ry-x remove" aria-label={`Remove ${n.title}`} onClick={() => s.remove(ids)}><Icon name="dismiss" filled size={10} /></button>
      {lead && s.look !== "classic" && <button type="button" className="ry-act" onClick={() => s.show(n, n.canReply)}>{n.canReply ? "Reply" : "Open"}</button>}
    </div>
  );
  return (
    <div className="ry-notes">
      {all.slice(0, 4).map(([key, list], i) =>
        list.length > 1 && open === key ? (
          <div key={key} className="ry-openstack">
            <div className="ry-between"><small>{list[0].title}</small><button type="button" className="ry-clear" onClick={() => setOpen(null)}>Show less</button></div>
            {list.map((n) => row(n, 1, false, [n.id], () => s.show(n)))}
          </div>
        ) : (
          row(list[0], list.length, i === 0, list.map((n) => n.id), () => (list.length > 1 ? setOpen(key) : s.show(list[0])))
        ),
      )}
      {s.look !== "classic" && (
        <div className="ry-between ry-foot">
          <span>{s.notes.length === 1 ? "1 notification" : `${s.notes.length} notifications`}</span>
          <button type="button" onClick={() => s.remove(s.notes.map((n) => n.id))}>Clear all</button>
        </div>
      )}
    </div>
  );
}

// ---- Shelf, Calendar, Mirror

function FileIcon({ name, size = 40 }: { name: string; size?: number }) {
  const kind = name.split(".").pop() ?? "";
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <path fill="#fff" stroke="#0000002e" d="M9 3.5h15l8 8v25H9z" />
      <path fill="#e3e6ea" d="M24 3.5v8h8z" />
      <text x="20.5" y="29" textAnchor="middle" fontSize="8" fontWeight="700" fill={{ pdf: "#c23b32", png: "#2f7fd0", csv: "#2e8b45" }[kind] ?? "#555"}>{kind.toUpperCase()}</text>
    </svg>
  );
}

function Shelf({ island: s }: Parts) {
  if (!s.shelf.length)
    return (
      <div className="ry-shelf empty">
        <Icon name="tray_item_add" size={26} />
        <b>Drop files here</b>
        <span>Keep them here, drag them out anytime, or send with AirDrop</span>
      </div>
    );
  return (
    <div className="ry-shelf">
      <div className="ry-files">
        {s.shelf.map((f) => (
          <div key={f} className="ry-file">
            <FileIcon name={f} />
            <span>{f}</span>
            <button type="button" className="ry-x" aria-label={`Remove ${f} from the shelf`} onClick={() => s.setShelf(s.shelf.filter((x) => x !== f))}><Icon name="dismiss" filled size={9} /></button>
          </div>
        ))}
      </div>
      <div className="ry-between">
        <Chip icon="share" onClick={() => s.setSay("On your Mac this opens AirDrop with these files.")}>AirDrop all</Chip>
        <Chip icon="delete" onClick={() => s.setShelf([])}>Clear</Chip>
      </div>
    </div>
  );
}

const events: { title: string; time: string; color: string }[][] = [
  [{ title: "Design review", time: "10.00 – 11.00", color: "#0a84ff" }, { title: "Lunch with Alex", time: "12.00 – 13.00", color: "#30b158" }],
  [{ title: "Swimming", time: "18.30 – 19.30", color: "#ff9f0a" }],
  [],
  [{ title: "Dentist", time: "8.30 – 9.00", color: "#ff375f" }, { title: "Plan the garden", time: "16.00 – 17.00", color: "#30b158" }],
];

function Week() {
  const now = useNow();
  const [away, setAway] = useState(0);
  const day = (by: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + by);
  const shown = day(away);
  const list = events[(away + 8) % 4];
  return (
    <div className="ry-week">
      <span className="ry-month"><b>{shown.toLocaleDateString("en", { month: "short" })}</b> {shown.getFullYear()}</span>
      <div className="ry-days">
        {[-5, -4, -3, -2, -1, 0, 1].map((by) => (
          <button key={by} type="button" aria-pressed={away === by} className={cx(by === 0 && "today")} aria-label={day(by).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" })} onClick={() => setAway(by)}>
            <small>{day(by).toLocaleDateString("en", { weekday: "narrow" })}</small>
            <b>{day(by).getDate()}</b>
          </button>
        ))}
      </div>
      {list.length ? list.map((e) => (
        <div key={e.title} className="ry-event" style={{ "--event": e.color } as React.CSSProperties}><b>{e.title}</b><small>{e.time}</small></div>
      )) : <small className="ry-soft">No events</small>}
    </div>
  );
}

function Mirror() {
  return (
    <div className="ry-mirror">
      <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path fill="#6f8a9a" d="M0 0h400v200H0z" />
        <path fill="#87a2b0" d="M250 0h110v130H250z" />
        <path fill="#5f7886" d="M0 150h400v50H0z" />
        <path fill="#2f4a3a" d="M110 200c4-44 38-62 90-62s86 18 90 62z" />
        <path fill="#d9a583" d="M182 112h36v34q-18 14-36 0z" />
        <ellipse cx="200" cy="88" rx="33" ry="40" fill="#e6b795" />
        <path fill="#3a2a26" d="M165 86c-6-40 16-56 38-54 28 2 38 24 32 54-4-18-14-26-34-26-16 0-32 6-36 26z" />
      </svg>
      <span>Your camera shows here. This page doesn’t use it.</span>
    </div>
  );
}

// ---- Code

function Code({ island: s, ink }: Parts) {
  const [text, setText] = useState("");
  const chat = useRef<HTMLDivElement>(null);
  const { step, chat: lines } = s.agent;
  useEffect(() => {
    chat.current?.scrollTo({ top: chat.current.scrollHeight });
  }, [lines.length, step]);
  const busy = step !== null && step !== "ask";
  return (
    <div className="ry-code">
      <div className="ry-bar">
        {step === "ask" ? <Wash flow={{ kind: "beat", tint: ink.orange }} /> : step && <Wash key={step.work} flow={{ kind: "work", work: step.work, tint: workTint(step.work, ink) }} />}
        <span className="ry-avatar" style={{ borderColor: step === "ask" ? ink.orange : step ? workTint(step.work, ink) : undefined }}><i /></span>
        <div className="ry-lines grow">
          <b>{lines.length ? "Add a dark mode toggle" : "New session"}</b>
          <span className="ry-status">
            <Icon name="folder" size={12} />weather-app ·{" "}
            {step === "ask" ? <b>Needs permission</b> : step ? <>{step.text} · <Since at={s.agent.since} /></> : lines.length ? "Idle" : "Ready"}
          </span>
        </div>
        <span className="ry-context" title="Context usage"><Ring value={lines.length ? 0.2 : 0.02} color="currentColor" size={14} width={2.4} />{lines.length ? "20%" : "2%"}</span>
        {step && <button type="button" className="ry-square on" aria-label="Stop" title="Stop" onClick={() => s.agent.reset(lines)}><Icon name="stop" filled size={12} /></button>}
        <button type="button" className="ry-square" aria-label="New session" title="New session" onClick={() => s.agent.reset()}><Icon name="add" size={16} /></button>
      </div>
      <div className="ry-chat" ref={chat} tabIndex={0} aria-label="Chat">
        {lines.length === 0 && <p className="ry-soft">What should the agent do in weather-app?</p>}
        {lines.map((l, i) =>
          l.kind === "tool" ? (
            <div key={i} className="ry-tool">
              <Icon name={l.name === "read" ? "document" : l.name === "edit" ? "edit" : "chevron_right"} size={13} />
              <span>{l.name}</span>
              <code>{l.what}</code>
              {l.lines && <><span style={{ color: ink.green }}>+{l.lines[0]}</span><span style={{ color: ink.red }}>−{l.lines[1]}</span></>}
              {l.done && <span style={{ color: ink.green }}><Icon name="checkmark" size={13} filled /></span>}
            </div>
          ) : (
            <p key={i} className={l.kind === "you" ? "you" : undefined}>{l.text}</p>
          ),
        )}
      </div>
      {step === "ask" && (
        <div className="ry-permit" style={{ background: `color-mix(in srgb, ${ink.orange} 16%, transparent)` }}>
          <div className="ry-lines grow"><b>Run a command?</b><code>swift build</code></div>
          <button type="button" onClick={() => s.agent.answer(false)}>Deny</button>
          <button type="button" className="strong" onClick={() => s.agent.answer(true)}>Allow once</button>
        </div>
      )}
      <form
        className="ry-prompt"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim() || step) return;
          s.agent.ask(text.trim());
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.currentTarget.value)} placeholder="Type a prompt or /command…" aria-label="Prompt" autoComplete="off" maxLength={300} />
        <span className="ry-model"><Icon name="bot" size={14} />build</span>
        <button type="submit" aria-label="Send" disabled={busy || !text.trim()}><Icon name="arrow_up" filled size={14} /></button>
      </form>
    </div>
  );
}

// ---- Tools

function Tools({ island: s }: Parts) {
  const [picking, setPicking] = useState(false);
  const classic = s.look === "classic";
  const only = (what: string) => () => {
    s.close();
    s.setSay(`On your Mac this ${what}.`);
  };
  const items: { id: string; title: string; icon: IconName; run: () => void }[] = [
    { id: "area", title: "Capture area", icon: "border_outside", run: s.capture },
    { id: "screen", title: classic ? "Capture screen" : "Full screen", icon: "scan_camera", run: s.capture },
    { id: "record", title: s.recording !== null ? "Stop recording" : classic ? "Record screen" : "Record", icon: "record", run: () => { s.close(); s.record(); } },
    { id: "tool", title: "Screenshot tool", icon: "select_object", run: only("opens the screenshot toolbar") },
    { id: "color", title: "Pick color", icon: "eyedropper", run: only("picks a colour from anywhere on the screen") },
    { id: "sleep", title: classic ? "Sleep display" : "Sleep", icon: "weather_moon", run: () => { s.close(); s.setAsleep(true); } },
    { id: "center", title: "Notif Center", icon: "text_bullet_list_square", run: only("opens Notification Center") },
    { id: "timer", title: s.timer ? "Timer on" : "Timer", icon: "timer", run: () => setPicking(!picking) },
  ];
  const order = s.look === "tiles" ? ["area", "record", "timer", "screen", "tool", "color", "sleep", "center"] : items.map((i) => i.id);
  return (
    <div>
      <div className={cx("ry-tools", s.look)}>
        {order.map((id) => {
          const item = items.find((i) => i.id === id)!;
          return (
            <button key={id} type="button" className={id} aria-expanded={id === "timer" ? picking : undefined} title={item.title} aria-label={item.title} onClick={item.run}>
              <i><Icon name={item.icon} size={20} /></i>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>
      {picking && (
        <TimerPicker
          cancel={() => setPicking(false)}
          start={(seconds) => {
            s.startTimer(seconds);
            s.close();
          }}
        />
      )}
    </div>
  );
}

const ROW = 26;
function Wheel({ label, count, value, set }: { label: string; count: number; value: number; set: (v: number) => void }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    if (el && Math.round(el.scrollTop / ROW) !== value) el.scrollTo({ top: value * ROW });
  }, [value]);
  return (
    <div className="ry-wheel">
      <div ref={list} tabIndex={0} aria-label={label} onScroll={(e) => set(clamp(Math.round(e.currentTarget.scrollTop / ROW), 0, count - 1))}>
        {Array.from({ length: count }, (_, n) => <span key={n} className={cx(n === value && "on")} onClick={() => set(n)}>{n}</span>)}
      </div>
      <small>{label}</small>
    </div>
  );
}

function TimerPicker({ cancel, start }: { cancel: () => void; start: (seconds: number) => void }) {
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [sec, setSec] = useState(0);
  const total = h * 3600 + m * 60 + sec;
  return (
    <div className="ry-picker">
      <div className="ry-wheels">
        <Wheel label="hr" count={24} value={h} set={setH} />
        <Wheel label="min" count={60} value={m} set={setM} />
        <Wheel label="sec" count={60} value={sec} set={setSec} />
      </div>
      <div className="ry-presets">
        {[1, 5, 10, 15, 25, 45].map((n) => <button key={n} type="button" onClick={() => { setH(0); setM(n); setSec(0); }}>{n}m</button>)}
      </div>
      <div className="ry-between">
        <button type="button" className="ry-disc" onClick={cancel}>Cancel</button>
        <button type="button" className="ry-disc go" disabled={!total} onClick={() => start(total)}>Start</button>
      </div>
    </div>
  );
}

// ---- Settings

function Segments<T extends string | boolean>({ label, value, options, set }: { label: string; value: T; options: [string, T][]; set: (v: T) => void }) {
  return (
    <span className="ry-segments" role="group" aria-label={label}>
      {options.map(([name, v]) => <button key={name} type="button" aria-pressed={value === v} onClick={() => set(v)}>{name}</button>)}
    </span>
  );
}
function Line({ name, children }: { name: string; children: React.ReactNode }) {
  return <div className="ry-setting"><span>{name}</span>{children}</div>;
}
function Switch({ name, on, set }: { name: string; on: boolean; set: (on: boolean) => void }) {
  return <Line name={name}><button type="button" role="switch" aria-checked={on} aria-label={name} className="ry-switch" onClick={() => set(!on)} /></Line>;
}
function Points({ name, value, from, to, set }: { name: string; value: number; from: number; to: number; set: (v: number) => void }) {
  const at = (value - from) / (to - from);
  return (
    <Line name={name}>
      <Slider label={name} value={at} step={1 / (to - from)} said={`${value} points`} set={(v) => set(Math.round(from + v * (to - from)))} className="ry-points"><i style={{ width: `${at * 100}%` }} /></Slider>
      <b className="ry-pt">{value === 0 ? "off" : `${value} pt`}</b>
    </Line>
  );
}

function Settings({ island: s, ink }: Parts) {
  const [page, setPage] = useState("Style");
  const color = s.color === "page" ? (ink.light ? "santoryu-light" : "santoryu") : s.color;
  const custom = color !== "reverse" && color !== "system";
  return (
    <div className="ry-settings">
      <Segments label="Settings pages" value={page} options={["Style", "Size", "Idle"].map((n) => [n, n])} set={setPage} />
      {page === "Style" && (
        <div className="ry-group">
          <h4>Appearance</h4>
          <Line name="Layout"><Segments label="Layout" value={s.look} options={[["Flow", "flow"], ["Tiles", "tiles"], ["Classic", "classic"]]} set={s.setLook} /></Line>
          <Line name="Shape"><Segments label="Shape" value={s.notch} options={[["Notch", true], ["Island", false]]} set={s.setNotch} /></Line>
          <Line name="Color">
            <Segments label="Color" value={custom ? "custom" : (color as string)} options={[["Reverse", "reverse"], ["System", "system"], ["Custom", "custom"]]} set={(v) => s.setColor(v === "custom" ? "#5e5ce6" : (v as Color))} />
          </Line>
          <div className="ry-swatches">
            {presets.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={color === c} style={{ background: c }} onClick={() => s.setColor(c)} />)}
          </div>
          {custom && (
            <div className="ry-themes">
              <span>Theme</span>
              {([["Santoryu Dark", "santoryu", "#101812", "#80b96a"], ["Santoryu Light", "santoryu-light", "#eeeae1", "#4f7a42"]] as const).map(([name, id, base, dot]) => (
                <button key={id} type="button" aria-pressed={color === id} onClick={() => s.setColor(id)}><i style={{ background: `radial-gradient(${dot} 34%, ${base} 38%)` }} />{name}</button>
              ))}
            </div>
          )}
        </div>
      )}
      {page === "Size" && (
        <div className="ry-group">
          <h4>Size</h4>
          <Points name="Width" value={s.size.width} from={80} to={260} set={(width) => s.setSize({ ...s.size, width })} />
          <Points name="Height" value={s.size.height} from={14} to={40} set={(height) => s.setSize({ ...s.size, height })} />
          <Points name="Logo" value={s.size.logo} from={0} to={18} set={(logo) => s.setSize({ ...s.size, logo })} />
          <Points name="Tab icons" value={s.size.tabs} from={10} to={20} set={(n) => s.setSize({ ...s.size, tabs: n })} />
        </div>
      )}
      {page === "Idle" && (
        <>
          <div className="ry-group">
            <h4>When idle, show</h4>
            <Switch name="Battery" on={s.idle.battery} set={(battery) => s.setIdle({ ...s.idle, battery })} />
            <Switch name="Clock" on={s.idle.clock} set={(on) => s.setIdle({ ...s.idle, clock: on })} />
            <Switch name="Date" on={s.idle.date} set={(date) => s.setIdle({ ...s.idle, date })} />
            <Switch name="Notification count" on={s.idle.count} set={(count) => s.setIdle({ ...s.idle, count })} />
          </div>
          <div className="ry-group">
            <h4>Home</h4>
            <Switch name="Quran" on={s.quran} set={s.setQuran} />
          </div>
        </>
      )}
    </div>
  );
}

// ---- the desk

const widths = { compact: 400, detail: 440, open: 440, code: 480, level: 340 };

function IslandShape(p: Parts) {
  const { island: s, ink } = p;
  const { width: desk } = useStage();
  const now = useNow();
  const [body, size] = useSize<HTMLDivElement>();
  const shape = useRef<HTMLDivElement>(null);
  const pill = pillOf(p, now);
  const idle = s.mode === "idle";
  const high = s.size.height + (s.hover && pill.id === "idle" ? 3 : 0);
  const wide = Math.min(desk - 16, s.mode === "open" ? (s.tab === "code" ? widths.code : widths.open + Math.max(0, s.size.tabs - 13) * 18) : s.mode === "idle" ? 0 : widths[s.mode]);
  const radius = idle ? Math.min(high / 2 + 8, (size?.h ?? high) / 2) : { flow: 28, tiles: 30, classic: 24 }[s.look];
  // a press beside the open island closes it, as on the Mac
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      const at = e.target as Element;
      if (shape.current?.contains(at)) return;
      s.setHover(false);
      if (!idle && s.mode !== "compact" && !at.closest("[data-keeps-open]")) s.close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });

  /** a question or a call shows its buttons first where there is no pointer to rest on it */
  const press = () => (["ask", "ring", "call"].includes(pill.id) && !s.hover ? s.setHover(true) : s.open(pill.press === "code" ? "code" : undefined));
  const second = s.look === "tiles" && idle && !s.flash && !s.hud && s.call?.state !== "incoming" && secondOf(p);
  return (
    <div className="ry-top" style={{ top: s.notch ? 0 : 3 }}>
      {idle && <button type="button" className="ry-hit" tabIndex={-1} aria-hidden onClick={press} />}
      <div
        ref={shape}
        className={cx("ry-island", s.mode, s.look, s.notch && "notch", ink.accent && "santoryu")}
        style={
          {
            "--fg": ink.fg,
            "--bg": ink.bg,
            "--accent": ink.accent ?? ink.fg,
            "--on-accent": ink.accent ? (ink.light ? "#fff" : "#101812") : ink.bg,
            width: size?.w,
            height: size?.h,
            borderRadius: s.notch ? `0 0 ${radius}px ${radius}px` : radius,
          } as React.CSSProperties
        }
        onPointerEnter={() => s.setHover(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && s.setHover(false)}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || idle) return;
          e.stopPropagation();
          s.close();
        }}
      >
        <div ref={body} className="ry-body" style={{ width: idle ? undefined : wide }}>
          {idle ? (
            <div className="ry-pill" key={pill.id} style={{ minWidth: pill.width ?? 150, minHeight: high }}>
              {pill.flow && <Wash flow={pill.flow} />}
              <button
                type="button"
                className="ry-cover"
                aria-label="Open the island"
                onClick={press}
              />
              {pill.row}
            </div>
          ) : s.mode === "compact" && s.note ? (
            <Compact {...p} note={s.note} key={s.note.id} />
          ) : s.mode === "detail" && s.note ? (
            <Detail {...p} note={s.note} key={s.note.id} />
          ) : (
            <Open {...p} key={s.look} />
          )}
        </div>
      </div>
      {second}
      {!s.used && idle && <span className="ry-hint" aria-hidden>Click the island</span>}
    </div>
  );
}

/** Tiles: a second thing that is going on gets its own circle beside the pill. */
function secondOf({ island: s, player }: Parts) {
  const running = [s.recording !== null, !!s.call, !!s.timer, !!s.agent.step].filter(Boolean).length;
  if (!running || !player.playing) return null;
  return (
    <button type="button" className="ry-second" aria-label="Open the song" style={{ width: s.size.height, height: s.size.height }} onClick={() => { s.setHome("music"); s.open("home"); }}>
      <Cover song={player.song} size={s.size.height} />
    </button>
  );
}

/** Files on the desk: drag one onto the island, or press it. */
function DeskFile({ name, island: s }: { name: string; island: Island }) {
  const [off, setOff] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number; scale: number } | null>(null);
  const add = () => {
    if (!s.shelf.includes(name)) s.setShelf([...s.shelf, name]);
    s.open("shelf");
  };
  const overIsland = (e: React.PointerEvent) => {
    const r = e.currentTarget.closest(".lp")?.querySelector(".ry-island")?.getBoundingClientRect();
    return !!r && e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY < r.bottom + 40;
  };
  return (
    <button
      type="button"
      data-keeps-open
      className={cx("ry-deskfile", off && "dragged")}
      aria-label={`Put ${name} on the shelf`}
      style={off ? { transform: `translate(${off.x}px, ${off.y}px)` } : undefined}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        start.current = { x: e.clientX, y: e.clientY, scale: r.width / e.currentTarget.offsetWidth };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const from = start.current;
        if (!from) return;
        const x = (e.clientX - from.x) / from.scale;
        const y = (e.clientY - from.y) / from.scale;
        if (!off && Math.hypot(x, y) < 6) return;
        setOff({ x, y });
        if (overIsland(e) && s.mode !== "open") s.open("shelf");
      }}
      onPointerUp={(e) => {
        if (off && overIsland(e)) add();
        start.current = null;
        // the click that follows a drag must not count as a press
        window.setTimeout(() => setOff(null));
      }}
      onPointerCancel={() => { start.current = null; setOff(null); }}
      onClick={() => !off && add()}
    >
      <FileIcon name={name} size={44} />
      <span>{name}</span>
    </button>
  );
}

export default function RynamicLive() {
  const dark = usePageDark();
  const island = useIsland();
  return (
    <div className="lp-frame" style={springs}>
      <Stage least={464} full={820} most={1.3} height={540} className={cx("ry-desk", dark && "dark")}>
        <Desk island={island} dark={dark} />
      </Stage>
      <div className="lp-tray" data-keeps-open>
        <div className="lp-pick" role="group" aria-label="Layout of the island">
          {(["flow", "tiles", "classic"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={island.look === l} onClick={() => { island.setLook(l); island.open(); }}>{l[0].toUpperCase() + l.slice(1)}</button>
          ))}
        </div>
        <div className="lp-things" role="group" aria-label="Make something happen">
          <button type="button" onClick={island.receive}><Icon name="chat" />A message</button>
          <button type="button" onClick={() => { island.close(); island.setCall(island.call ? null : { state: "incoming", since: 0, muted: false }); }}><Icon name="call" />{island.call ? "End the call" : "A call"}</button>
          <button type="button" onClick={() => { island.close(); island.plug(); }}><Icon name="flash" />{island.charging ? "Unplug" : "Plug in"}</button>
          <button type="button" onClick={() => { island.close(); island.louder(); }}><Icon name="speaker_2" />Louder</button>
          <button type="button" onClick={() => { island.close(); island.alert({ icon: "keyboard_shift_uppercase", title: "Caps Lock", tint: "green", level: 1 }); }}><Icon name="keyboard_shift_uppercase" />Caps Lock</button>
          <button type="button" onClick={() => { island.close(); island.startTimer(60); }}><Icon name="timer" />A timer</button>
          <button type="button" disabled={island.agent.step !== null} onClick={() => { island.close(); island.agent.ask("Make the colours follow the system"); }}><Icon name="bot" />An agent at work</button>
        </div>
      </div>
      <p className="lp-say" role="status">{island.say}</p>
    </div>
  );
}

function Desk({ island: s, dark }: { island: Island; dark: boolean }) {
  const ink = inkOf(s.color, dark);
  const player = usePlayer([songs.nightDrive, songs.lowTide, songs.paperBoats], 102);
  const verses = useVerses();
  const now = useNow();
  return (
    <>
      <div className="ry-menubar" aria-hidden>
        <b>Notes</b><span>File</span><span>Edit</span><span>View</span>
        <span className="grow" />
        <Icon name="wifi_1" size={15} />
        <span>{now.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" })}</span>
        <span>{clock(now)}</span>
      </div>
      <div className="ry-files-on-desk">
        {files.map((f) => <DeskFile key={f} name={f} island={s} />)}
      </div>
      <i className="ry-dim" style={{ opacity: Math.max(0, 0.7 - s.bright) * 0.75 }} />
      <IslandShape island={s} ink={ink} player={player} verses={verses} />
      {s.shot > 0 && <i key={s.shot} className="ry-shot" />}
      {s.asleep && (
        <button
          type="button"
          className="ry-asleep"
          onClick={() => {
            s.setAsleep(false);
            s.alert({ icon: "lock_open", title: "Unlocked", tint: "", level: 1 });
          }}
        >
          The display sleeps. Click to wake it.
        </button>
      )}
    </>
  );
}
