"use client";

import { useCallback, useState } from "react";
import { useEvery, useLater, type Work } from "./kit";
import verses from "./verses.json";

/** Made-up songs and pictures for the live previews. */

export type Song = {
  title: string;
  artist: string;
  seconds: number;
  /** the colour of the cover: behind text on light and on dark, and as a tile under white text */
  light: string;
  dark: string;
  solid: string;
  cover: () => React.ReactNode;
};

const nightDrive: Song = {
  title: "Night Drive",
  artist: "Lena Hart",
  seconds: 222,
  light: "#a0408c",
  dark: "#d95fc0",
  solid: "#7f2f78",
  cover: () => (
    <>
      <path fill="#3d2163" d="M0 0h100v100H0z" />
      <circle cx="68" cy="38" r="21" fill="#f2a65a" />
      <path fill="#27123f" d="m0 68 23-16 17 16zM62 68l22-13 16 11v3z" />
      <path fill="#8a3878" d="M0 67h100v33H0z" />
      <path fill="#f7d9b0" d="M49 67h4l7 33H42z" />
    </>
  ),
};

const lowTide: Song = {
  title: "Low Tide",
  artist: "Marlow & the Lanterns",
  seconds: 214,
  light: "#a8512f",
  dark: "#f0895c",
  solid: "#6d3320",
  cover: () => (
    <>
      <path fill="#3b2f63" d="M0 0h100v26H0z" />
      <path fill="#9a5470" d="M0 24h100v18H0z" />
      <path fill="#e58566" d="M0 42h100v22H0z" />
      <circle cx="50" cy="54" r="17" fill="#ffdf97" />
      <path fill="#2a2253" d="M0 62h100v38H0z" />
      <path stroke="#6d5b99" strokeWidth="2.5" d="M8 72h84M18 81h64M30 90h40" />
    </>
  ),
};

const paperBoats: Song = {
  title: "Paper Boats",
  artist: "The Tin Umbrellas",
  seconds: 187,
  light: "#23788a",
  dark: "#58bfd2",
  solid: "#245f6c",
  cover: () => (
    <>
      <path fill="#bfe3e0" d="M0 0h100v100H0z" />
      <circle cx="22" cy="24" r="10" fill="#f6c667" />
      <path fill="#fff" d="m50 26 20 30H50zM46 34v22H30z" />
      <path fill="#e8705f" d="M22 60h58L68 74H34z" />
      <path fill="#2f8798" d="M0 72q12-6 25 0t25 0 25 0 25 0v28H0z" />
    </>
  ),
};

export const songs = { nightDrive, lowTide, paperBoats };

export function Cover({ song, size, className }: { song: Song; size: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={{ borderRadius: size * 0.22 }} aria-hidden>
      {song.cover()}
    </svg>
  );
}

/** A player without sound: the time runs, songs follow each other. */
export function usePlayer(list: Song[], from: number) {
  const [track, setTrack] = useState({ index: 0, at: from });
  const [playing, setPlaying] = useState(true);
  const song = list[track.index];
  const skip = useCallback(
    (by: number) => setTrack((t) => ({ index: (t.index + by + list.length) % list.length, at: 0 })),
    [list.length],
  );
  useEvery(1000, playing, () => (track.at + 1 >= song.seconds ? skip(1) : setTrack({ ...track, at: track.at + 1 })));
  return {
    song,
    at: track.at,
    level: track.at / song.seconds,
    playing,
    toggle: () => setPlaying((p) => !p),
    next: () => skip(1),
    previous: () => (track.at > 3 ? setTrack({ ...track, at: 0 }) : skip(-1)),
    seek: (level: number) => setTrack({ ...track, at: Math.min(song.seconds - 1, level * song.seconds) }),
  };
}
export type Player = ReturnType<typeof usePlayer>;

/*
 * verses.json: Ar-Rahman 1 to 5, text and translation as published by the Ministry of Religious Affairs of Indonesia
 * (equran.id), which is what both apps show. Its letters are only ever coloured, never changed.
 */

/** The verse of the day. Reciting only moves the highlight: this page has no sound. */
export function useVerses() {
  const [verse, setVerse] = useState(0);
  const [word, setWord] = useState<number | null>(null);
  const words = verses[verse].arabic.split(" ");
  useEvery(1100, word !== null, () => setWord((w) => (w === null || w + 1 >= words.length ? null : w + 1)));
  return {
    all: verses,
    index: verse,
    name: `Ar-Rahman ${verse + 1}`,
    ...verses[verse],
    words,
    word,
    toggle: () => setWord((w) => (w === null ? 0 : null)),
    go: (to: number) => {
      setVerse((to + verses.length) % verses.length);
      setWord(null);
    },
  };
}
export type Verses = ReturnType<typeof useVerses>;

export function Arabic({ words, word, size }: { words: string[]; word: number | null; size: number }) {
  return (
    <p className="lp-arabic" dir="rtl" lang="ar" style={{ fontSize: size }}>
      {words.map((w, i) => (
        <span key={i} className={word === null || i < word ? undefined : i === word ? "now" : "ahead"}>
          {i > 0 && " "}
          {w}
        </span>
      ))}
    </p>
  );
}

// ---- a coding agent that only plays its part

export type ChatLine =
  | { kind: "you" | "agent"; text: string }
  | { kind: "tool"; name: "read" | "edit" | "run"; what: string; lines?: [number, number]; done: boolean };
export type AgentStep = { work: Work; text: string } | "ask" | null;

/** Reads a file, edits it, asks before it runs a command, then answers. No agent runs and nothing is sent. */
export function useAgent({ file, path, command, chat: first, notes }: { file: string; path: string; command: string; chat: ChatLine[]; notes: string }) {
  const [agent, setAgent] = useState<{ step: AgentStep; since: number; chat: ChatLine[] }>({ step: null, since: 0, chat: first });
  const later = useLater();

  type Turn = { step: AgentStep; ms?: number; add?: ChatLine; done?: boolean };
  const play = ([turn, ...rest]: Turn[]) => {
    if (!turn) return;
    setAgent((a) => ({
      ...a,
      step: turn.step,
      chat: [...a.chat.map((line) => (turn.done && line.kind === "tool" ? { ...line, done: true } : line)), ...(turn.add ? [turn.add] : [])],
    }));
    if (turn.ms) later(turn.ms, () => play(rest));
  };

  return {
    ...agent,
    ask: (text: string) => {
      setAgent((a) => ({ step: { work: "think", text: "Thinking" }, since: Date.now(), chat: [...a.chat, { kind: "you", text }] }));
      later(1900, () =>
        play([
          { step: { work: "read", text: `Reading ${file}` }, ms: 2300, add: { kind: "tool", name: "read", what: path, done: false } },
          { step: { work: "edit", text: `Editing ${file}` }, ms: 2600, done: true, add: { kind: "tool", name: "edit", what: path, lines: [12, 3], done: false } },
          { step: "ask", done: true },
        ]),
      );
    },
    answer: (allow: boolean) =>
      play(
        allow
          ? [
              { step: { work: "run", text: `Running ${command}` }, ms: 2800, add: { kind: "tool", name: "run", what: command, done: false } },
              { step: { work: "write", text: "Writing" }, ms: 1700, done: true },
              { step: null, add: { kind: "agent", text: `It works, and the change is in ${file}. ${notes}` } },
            ]
          : [
              { step: { work: "write", text: "Writing" }, ms: 1500 },
              { step: null, add: { kind: "agent", text: `Alright, I did not run it. ${notes}` } },
            ],
      ),
    /** stop, and go on with this chat */
    reset: (chat: ChatLine[] = []) => {
      later(0, () => {});
      setAgent({ step: null, since: 0, chat });
    },
  };
}
export type Agent = ReturnType<typeof useAgent>;
