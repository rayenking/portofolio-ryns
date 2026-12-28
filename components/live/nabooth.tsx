"use client";

import { ArrowUpRight, Mail, MessageCircle, Printer, RotateCcw, Smartphone } from "lucide-react";
import { useEffect, useReducer, useRef } from "react";
import { cx, Stage, useEvery, usePageDark } from "./kit";
import { qr } from "./nabooth-qr";
import "./live.css";
import "./nabooth.css";

/** The booth of Nabooth, drawn again after the tablet on nabooth.id. No camera: the guests are drawings. */

const steps = ["welcome", "shoot", "edit", "share"] as const;
type Step = (typeof steps)[number];

/** paper, ink and the four backgrounds of a strip */
const templates = [
  { name: "Mixed", paper: "#fff", ink: "#be185d", back: ["#ffc9d2,#ff9ccb", "#b8e6ff,#c4cfff", "#fff1c2,#ffcbd0", "#fccbe8,#f0a5ff"] },
  { name: "Sky", paper: "#e4f3ff", ink: "#1d5f94", back: ["#b8e6ff,#c4cfff", "#d3f1ff,#a5d8ff", "#c4cfff,#b8e6ff", "#a5d8ff,#dbe4ff"] },
  { name: "Sunny", paper: "#fff8e1", ink: "#a14a10", back: ["#fff1c2,#ffcbd0", "#ffe3a8,#ffd0a8", "#ffd9c2,#fff1c2", "#ffe9b3,#ffbfc3"] },
  { name: "Night", paper: "#22163a", ink: "#f0a5ff", back: ["#fccbe8,#f0a5ff", "#c9b8ff,#9f8cf2", "#ffb3dc,#c08cf5", "#d8c4ff,#f7a8dc"] },
];
const filters = [
  { name: "No filter", swatch: "#fff,#dcdce2", css: "none" },
  { name: "Warm", swatch: "#ffdf80,#ffa3a3", css: "sepia(.45) saturate(1.5)" },
  { name: "Rosy", swatch: "#ff9ccb,#e879f9", css: "hue-rotate(-22deg) saturate(1.3)" },
  { name: "Cool", swatch: "#b8e6ff,#a5b4fc", css: "hue-rotate(24deg) saturate(.9)" },
  { name: "Black and white", swatch: "#c9c9ce,#6b6b75", css: "grayscale(1) contrast(1.1)" },
];
/** each sticker has its own places on the strip: left, top in %, and how it is turned */
const stickers = [
  { sign: "★", name: "Stars", color: "#fbbf24", at: [[6, 3, -14], [80, 46, 16], [10, 71, 10]] },
  { sign: "♥", name: "Hearts", color: "#ec4899", at: [[80, 5, 14], [6, 49, -12], [78, 73, 12]] },
  { sign: "✿", name: "Flowers", color: "#a855f7", at: [[8, 26, -10], [79, 27, 18]] },
  { sign: "☺", name: "Smileys", color: "#f97316", at: [[42, 25, -8], [44, 70, 10]] },
];

type State = {
  step: Step;
  template: number;
  /** what the countdown shows; 0 is the moment of the photo */
  count: number;
  taken: number;
  filter: number;
  on: number[];
  phone: boolean;
  printed: number;
  say: string;
};
type Act =
  | { do: "go"; to: Step }
  | { do: "tick" | "snap" | "again" | "phone" | "print" }
  | { do: "template" | "filter" | "sticker"; pick: number }
  | { do: "say"; what: string };

const says: Record<Step, string> = {
  welcome: "Pick a template, then start the session.",
  shoot: "Four photos with a countdown each. Press the picture to take one right away.",
  edit: "Try a filter, add stickers, then share the strip.",
  share: "This code is a real one: it opens nabooth.id.",
};
const first: State = { step: "welcome", template: 0, count: 3, taken: 0, filter: 0, on: [], phone: false, printed: 0, say: says.welcome };

const snap = (s: State): State => ({ ...s, count: 0, taken: s.taken + 1 });

function next(s: State, a: Act): State {
  switch (a.do) {
    case "go":
      if (a.to === "shoot") return { ...s, step: "shoot", count: 3, taken: 0, filter: 0, on: [], printed: 0, say: says.shoot };
      // whoever jumps ahead finds a full strip there
      return { ...s, step: a.to, taken: a.to === "welcome" ? 0 : 4, printed: 0, say: says[a.to] };
    case "tick":
      if (s.step !== "shoot") return s;
      if (s.count > 1) return { ...s, count: s.count - 1 };
      if (s.count === 1) return snap(s);
      return s.taken < 4 ? { ...s, count: 3 } : next(s, { do: "go", to: "edit" });
    case "snap":
      return s.step === "shoot" && s.count > 0 ? snap(s) : s;
    case "again":
      return { ...first, template: s.template, phone: s.phone };
    case "phone":
      return { ...s, phone: !s.phone, say: s.phone ? "Back to the camera of the tablet." : "The phone is the camera now: closer, and where you put it." };
    case "print":
      return { ...s, printed: s.printed + 1, say: "Out comes the strip. On the real booth this goes through Print Agent." };
    case "template":
      return { ...s, template: a.pick };
    case "filter":
      return { ...s, filter: a.pick };
    case "sticker":
      return { ...s, on: s.on.includes(a.pick) ? s.on.filter((i) => i !== a.pick) : [...s.on, a.pick] };
    case "say":
      return { ...s, say: a.what };
  }
}

type BoothProps = { s: State; act: (a: Act) => void };

// ---- the guests

type Face = { eyes: "open" | "happy" | "wink"; mouth: "smile" | "laugh" | "kiss"; tilt: number; arm?: boolean };
const poses: { him: Face; her: Face; heart?: boolean }[] = [
  { him: { eyes: "open", mouth: "smile", tilt: 0 }, her: { eyes: "open", mouth: "laugh", tilt: 0 } },
  { him: { eyes: "happy", mouth: "laugh", tilt: -5, arm: true }, her: { eyes: "wink", mouth: "smile", tilt: -7 } },
  { him: { eyes: "wink", mouth: "smile", tilt: 8 }, her: { eyes: "happy", mouth: "laugh", tilt: 5, arm: true } },
  { him: { eyes: "open", mouth: "kiss", tilt: 9 }, her: { eyes: "happy", mouth: "smile", tilt: -9 }, heart: true },
];

function Eye({ x, shut }: { x: number; shut: boolean }) {
  return shut ? (
    <path d={`M${x - 5} 1q5 -7 10 0`} fill="none" stroke="#2b2833" strokeWidth="3" strokeLinecap="round" />
  ) : (
    <ellipse cx={x} cy="-1" rx="3.6" ry="4.4" fill="#2b2833" />
  );
}

function Features({ face, wide }: { face: Face; wide: number }) {
  return (
    <>
      <ellipse cx={-wide - 7} cy="11" rx="6" ry="4" fill="#f472b6" opacity=".4" />
      <ellipse cx={wide + 7} cy="11" rx="6" ry="4" fill="#f472b6" opacity=".4" />
      <Eye x={-wide} shut={face.eyes === "happy"} />
      <Eye x={wide} shut={face.eyes !== "open"} />
      {face.mouth === "smile" && <path d="M-10 13q10 11 20 0" fill="none" stroke="#7c3a24" strokeWidth="3.4" strokeLinecap="round" />}
      {face.mouth === "laugh" && (
        <>
          <path d="M-10 12h20q-1 13 -10 13t-10 -13z" fill="#9f1239" />
          <path d="M-7 12h14v3.5h-14z" fill="#fff" />
        </>
      )}
      {face.mouth === "kiss" && <ellipse cx="0" cy="16" rx="4" ry="4.8" fill="#be123c" />}
    </>
  );
}

function Arm({ side, sleeve, skin }: { side: 1 | -1; sleeve: string; skin: string }) {
  return (
    <g transform={`scale(${side} 1)`} strokeLinecap="round" fill="none">
      <path d="M42 -22C60 -34 64 -52 62 -72" stroke={sleeve} strokeWidth="17" />
      <path d="M61 -86l-6 -17M63 -86l5 -17" stroke={skin} strokeWidth="6" />
      <circle cx="62" cy="-84" r="9" fill={skin} />
    </g>
  );
}

function Guests({ pose }: { pose: number }) {
  const { him, her, heart } = poses[pose % poses.length];
  return (
    <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax meet" className="nb-guests" aria-hidden>
      <g transform="translate(104 190)">
        {him.arm && <Arm side={-1} sleeve="#60a5fa" skin="#dfa574" />}
        <path d="M-52 0C-52 -44 -32 -62 0 -62S52 -44 52 0z" fill="#60a5fa" />
        <path d="M-9 -80h18v20q-9 8 -18 0z" fill="#cf9263" />
        <path d="M-14 -61L0 -46L14 -61" fill="none" stroke="#bfdbfe" strokeWidth="5" />
        <g transform={`rotate(${him.tilt} 0 -70)`}>
          <circle cx="-36" cy="-106" r="8" fill="#dfa574" />
          <circle cx="36" cy="-106" r="8" fill="#dfa574" />
          <ellipse cy="-108" rx="35" ry="37" fill="#dfa574" />
          <path d="M-36 -110C-40 -162 40 -162 36 -110C31 -126 18 -131 4 -130C-12 -133 -30 -128 -36 -110z" fill="#2b2833" />
          <g transform="translate(0 -106)">
            <Features face={him} wide={13} />
          </g>
        </g>
      </g>
      <g transform="translate(216 190)">
        {her.arm && <Arm side={1} sleeve="#f472b6" skin="#f0c8a0" />}
        <g transform={`rotate(${her.tilt} 0 -60)`}>
          <path d="M-32 -96C-36 -148 36 -148 33 -96L36 -34H-36z" fill="#6b3f2a" />
        </g>
        <path d="M-44 0C-44 -38 -26 -54 0 -54S44 -38 44 0z" fill="#f472b6" />
        <path d="M-7 -70h14v18q-7 6 -14 0z" fill="#dfb086" />
        <path d="M-12 -53L0 -40L12 -53" fill="none" stroke="#fbcfe8" strokeWidth="5" />
        <g transform={`rotate(${her.tilt} 0 -60)`}>
          <ellipse cy="-94" rx="29" ry="32" fill="#f0c8a0" />
          <path d="M-31 -90C-34 -136 34 -136 31 -90C28 -104 20 -112 10 -116C-4 -106 -24 -108 -31 -90z" fill="#6b3f2a" />
          <circle cx="21" cy="-120" r="6" fill="#fbbf24" />
          <g transform="translate(0 -90) scale(.94)">
            <Features face={her} wide={12} />
          </g>
        </g>
      </g>
      {heart && <path d="M161 62c-9 -14 -29 -3 -19 13c4 7 12 12 19 18c7 -6 15 -11 19 -18c10 -16 -10 -27 -19 -13z" fill="#ec4899" />}
    </svg>
  );
}

// ---- the strip

function Photo({ s, shot }: { s: State; shot: number }) {
  return (
    <div className="nb-photo" style={{ background: `linear-gradient(135deg, ${templates[s.template].back[shot]})`, filter: filters[s.filter].css }}>
      <Guests pose={shot} />
    </div>
  );
}

function Strip({ s, className }: { s: State; className?: string }) {
  const { paper, ink } = templates[s.template];
  return (
    <div className={cx("nb-strip", className)} style={{ background: paper, color: ink }}>
      {[0, 1, 2, 3].map((shot) => (
        <Photo key={shot} s={s} shot={shot} />
      ))}
      <span>NABOOTH</span>
      {s.on.map((i) =>
        stickers[i].at.map(([x, y, turn]) => (
          <i key={`${i}-${x}-${y}`} style={{ left: `${x}%`, top: `${y}%`, rotate: `${turn}deg`, color: stickers[i].color }}>
            {stickers[i].sign}
          </i>
        )),
      )}
    </div>
  );
}

// ---- the screens

function Welcome({ s, act }: BoothProps) {
  return (
    <div className="nb-welcome">
      <div className="nb-left">
        <span className="nb-logo" aria-hidden>
          Na<i>·</i><em>Booth</em>
        </span>
        <p className="nb-over">Welcome</p>
        <p className="nb-title">
          Nabooth<i>.</i>
        </p>
        <p className="nb-label">Pick a template</p>
        <div className="nb-templates" role="group" aria-label="Template">
          {templates.map((t, i) => (
            <button key={t.name} type="button" aria-label={t.name} aria-pressed={s.template === i} style={{ background: t.paper }} onClick={() => act({ do: "template", pick: i })}>
              {t.back.slice(0, 3).map((back) => (
                <i key={back} style={{ background: `linear-gradient(135deg, ${back})` }} />
              ))}
            </button>
          ))}
        </div>
        <button type="button" className="nb-start" onClick={() => act({ do: "go", to: "shoot" })}>
          <span>
            <ArrowUpRight size={24} aria-hidden />
          </span>
          Start session
        </button>
      </div>
      <div className="nb-arch">
        <div>
          <Guests pose={0} />
        </div>
      </div>
    </div>
  );
}

function Shoot({ s, act }: BoothProps) {
  // the guests take their next pose while the countdown runs
  const pose = s.count === 0 ? s.taken - 1 : s.taken;
  useEvery(720, true, () => act({ do: "tick" }));
  return (
    <div className="nb-shoot">
      <button type="button" className={cx("nb-view", s.phone && "close")} aria-label="Take the photo now" onClick={() => act({ do: "snap" })}>
        <Guests pose={pose} />
        {s.count > 0 ? (
          <b key={`${s.taken}-${s.count}`} className="nb-count">
            {s.count}
          </b>
        ) : (
          <i className="nb-flash" />
        )}
      </button>
      <span className="nb-pill">
        <i /> Smile!
      </span>
      {s.phone && (
        <span className="nb-pill source">
          <Smartphone size={14} aria-hidden /> Phone camera
        </span>
      )}
      <div className="nb-taken" role="img" aria-label={`${s.taken} of 4 photos taken`}>
        {[0, 1, 2, 3].map((shot) => (
          <span key={shot}>{shot < s.taken && <Photo s={s} shot={shot} />}</span>
        ))}
      </div>
    </div>
  );
}

function Edit({ s, act }: BoothProps) {
  return (
    <div className="nb-edit">
      <Strip s={s} />
      <div className="nb-tools">
        <p className="nb-title small">Edit strip</p>
        <p className="nb-label">Filter</p>
        <div className="nb-filters" role="group" aria-label="Filter">
          {filters.map((f, i) => (
            <button key={f.name} type="button" aria-label={f.name} aria-pressed={s.filter === i} style={{ background: `linear-gradient(135deg, ${f.swatch})` }} onClick={() => act({ do: "filter", pick: i })} />
          ))}
        </div>
        <p className="nb-label">Stickers</p>
        <div className="nb-stickers" role="group" aria-label="Stickers">
          {stickers.map((sticker, i) => (
            <button key={sticker.name} type="button" aria-label={sticker.name} aria-pressed={s.on.includes(i)} onClick={() => act({ do: "sticker", pick: i })}>
              {sticker.sign}
            </button>
          ))}
        </div>
        <button type="button" className="nb-main" onClick={() => act({ do: "go", to: "share" })}>
          Share
        </button>
      </div>
    </div>
  );
}

function Share({ s, act }: BoothProps) {
  return (
    <div className="nb-share">
      <div className="nb-out">
        {s.printed ? (
          <div className="nb-printer">
            <div>
              <Strip key={s.printed} s={s} className="coming" />
            </div>
            <span />
          </div>
        ) : (
          <div className="nb-gif">
            {[0, 1, 2, 3].map((shot) => (
              <Photo key={shot} s={s} shot={shot} />
            ))}
            <b>GIF</b>
          </div>
        )}
      </div>
      <div className="nb-send">
        <p className="nb-title small">Scan to get your photos</p>
        <svg viewBox="-2 -2 29 29" className="nb-qr" role="img" aria-label="QR code that opens nabooth.id">
          <path d={qr} fill="#0f172a" />
        </svg>
        <div className="nb-ways">
          <button type="button" onClick={() => act({ do: "say", what: "A guest would get the gallery on WhatsApp now. Here, nothing is sent." })}>
            <MessageCircle size={20} aria-hidden /> WhatsApp
          </button>
          <button type="button" onClick={() => act({ do: "say", what: "A guest would get the gallery by email now. Here, nothing is sent." })}>
            <Mail size={20} aria-hidden /> Email
          </button>
          <button type="button" onClick={() => act({ do: "print" })}>
            <Printer size={20} aria-hidden /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

const screens = { welcome: Welcome, shoot: Shoot, edit: Edit, share: Share };

function Booth({ s, act }: BoothProps) {
  const Screen = screens[s.step];
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(s.step);
  useEffect(() => {
    if (before.current === s.step) return;
    before.current = s.step;
    // the button that was pressed is gone with its screen, so the keyboard goes on from here
    if (document.activeElement === document.body) box.current?.focus({ preventScroll: true });
  }, [s.step]);
  return (
    <>
      <i className="nb-doorway" />
      <div className="nb-tablet">
        <div ref={box} key={s.step} tabIndex={-1} className="nb-screen" role="group" aria-label={`The booth: ${s.step}`}>
          <Screen s={s} act={act} />
        </div>
      </div>
      {s.phone && (
        <div className="nb-phone" aria-hidden>
          <div>
            <Guests pose={s.step === "shoot" && s.count > 0 ? s.taken : Math.max(0, s.taken - 1)} />
            <i />
          </div>
          <span>Phone as camera</span>
        </div>
      )}
    </>
  );
}

export default function NaboothLive() {
  const dark = usePageDark();
  const [s, act] = useReducer(next, first);
  return (
    <div className="lp-frame">
      <Stage least={430} full={900} most={1.25} height={580} className={cx("nb-desk", dark && "dark")}>
        <Booth s={s} act={act} />
      </Stage>
      <div className="lp-tray">
        <div className="lp-pick" role="group" aria-label="Screen of the booth">
          {steps.map((step) => (
            <button key={step} type="button" aria-pressed={s.step === step} onClick={() => act({ do: "go", to: step })}>
              {step[0].toUpperCase() + step.slice(1)}
            </button>
          ))}
        </div>
        <div className="lp-things" role="group" aria-label="More">
          <button type="button" aria-pressed={s.phone} onClick={() => act({ do: "phone" })}>
            <Smartphone size={16} aria-hidden />
            {s.phone ? "Use the tablet’s camera" : "Pair a phone"}
          </button>
          <button type="button" onClick={() => act({ do: "again" })}>
            <RotateCcw size={16} aria-hidden />
            Start over
          </button>
        </div>
      </div>
      <p className="lp-say" role="status">
        {s.say}
      </p>
    </div>
  );
}
