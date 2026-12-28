"use client";

import type { IconName } from "./icons";

/** Made-up programs, so that the bar has something to show. */
export const apps = {
  files: { name: "Files", title: "Garden plans", icon: "folder", color: "#f0b440", ink: "#5a3c00" },
  web: { name: "Browser", title: "How to prune a pear tree", icon: "globe", color: "#4a8fe0", ink: "#ffffff" },
  notes: { name: "Notes", title: "Seed list", icon: "note", color: "#f6d55c", ink: "#5a4600" },
  term: { name: "Terminal", title: "garden", icon: "window_console", color: "#2b3440", ink: "#dfe7ee" },
  photos: { name: "Photos", title: "Greenhouse, May", icon: "image", color: "#9a6fd0", ink: "#ffffff" },
  mail: { name: "Mail", title: "Inbox", icon: "mail", color: "#e2664a", ink: "#ffffff" },
  code: { name: "Editor", title: "reminder.rs", icon: "code", color: "#3b6fb6", ink: "#ffffff" },
  music: { name: "Player", title: "Player", icon: "music_note_2", color: "#c7568f", ink: "#ffffff" },
  planner: { name: "Planner", title: "This week", icon: "calendar", color: "#3fa58c", ink: "#ffffff" },
  chat: { name: "Chat", title: "Mira", icon: "chat", color: "#58b368", ink: "#ffffff" },
  sheets: { name: "Sheets", title: "Harvest", icon: "table", color: "#2f9e62", ink: "#ffffff" },
  shop: { name: "Shop", title: "Shop", icon: "shopping_bag", color: "#d98032", ink: "#ffffff" },
  camera: { name: "Camera", title: "Camera", icon: "camera", color: "#7b8794", ink: "#ffffff" },
  weather: { name: "Weather", title: "Weather", icon: "weather_partly_cloudy_day", color: "#62b0e8", ink: "#ffffff" },
} satisfies Record<string, { name: string; title: string; icon: IconName; color: string; ink: string }>;
export type AppKey = keyof typeof apps;

const heights = [44, 60, 72, 82, 74, 58, 46];

function Tree() {
  return (
    <svg viewBox="0 0 150 190" width="150" height="190">
      <path stroke="#7a5a3c" strokeWidth="9" strokeLinecap="round" fill="none" d="M75 186V96M75 130 42 92M75 118l34-36M75 96 70 52" />
      <g fill="#8db154"><circle cx="40" cy="84" r="24" /><circle cx="112" cy="76" r="25" /><circle cx="70" cy="42" r="28" /><circle cx="86" cy="98" r="17" /></g>
      <g fill="#f0c04a"><ellipse cx="50" cy="96" rx="6" ry="8" /><ellipse cx="106" cy="92" rx="6" ry="8" /><ellipse cx="82" cy="58" rx="6" ry="8" /></g>
    </svg>
  );
}

/** What stands in a window, always 520 by 320 points; the bar scales it for its small pictures. */
export function WindowFace({ app }: { app: AppKey }) {
  switch (app) {
    case "web":
      return (
        <div className="rw rw-web">
          <div className="rw-address">tides</div>
          <h5>Tides and moon this week</h5>
          <p>High water at the north harbour</p>
          <div className="rw-chart">{heights.map((h, i) => <span key={i}><small>{(h / 28).toFixed(1)} m</small><i style={{ height: h }} />{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span>)}</div>
        </div>
      );
    case "files":
      return (
        <div className="rw rw-files">
          <nav><b>Garden plans</b><span>Pictures</span><span>Documents</span><span>Downloads</span></nav>
          <div>{([["Beds", "#f0b440"], ["Greenhouse", "#f0b440"], ["Seeds", "#f0b440"], ["spring.png", "#8fc7a0"], ["pond.png", "#7fb2dc"], ["path.png", "#d9a37c"], ["costs.csv", "#6fa57c"], ["notes.txt", "#c9c4b8"]] as const).map(([name, color]) => <span key={name}><i style={{ background: color }} />{name}</span>)}</div>
        </div>
      );
    case "notes":
      return (
        <div className="rw rw-notes">
          <h5>Seed list</h5>
          <p>Tomatoes: every two days, in the evening</p><p>Beans along the south wall</p><p>Basil stays inside until May</p><p>Ask Mira about the plant swap on Saturday</p>
        </div>
      );
    case "term":
      return <pre className="rw rw-term">{"garden> cargo test\n\n"}<i>{"  ok "}</i>{"reminder::rain_waits_a_day\n"}<i>{"  ok "}</i>{"reminder::evening_only\n"}<i>{"  ok "}</i>{"beds::south_wall\n\n"}{"14 passed, 0 failed in 1.84 s\n\ngarden> _"}</pre>;
    case "photos":
      return <div className="rw rw-photos">{["#f3a683", "#778beb", "#e77f67", "#63cdda", "#f5cd79", "#cf6a87", "#786fa6", "#3dc1d3", "#8fc7a0", "#f7b6cf"].map((c, i) => <i key={i} style={{ background: `linear-gradient(${c}, color-mix(in srgb, ${c} 60%, #20304a))` }} />)}</div>;
    case "code":
      return (
        <pre className="rw rw-code">
          <b>fn</b>{" evening(sky: &Sky) -> bool {\n    "}<b>if</b>{" sky.rained_today() {\n        "}<b>return false</b>{";\n    }\n    sky.hour() >= "}<i>18</i>{"\n}\n\n"}<u>{"// after rain it waits a day"}</u>
        </pre>
      );
    case "planner":
      return (
        <div className="rw rw-list">
          <h5>This week</h5>
          <p><b>Mon</b>Water the south beds</p><p><b>Wed</b>Dentist, 8:30</p><p><b>Sat</b>Plant swap, the old greenhouse</p>
        </div>
      );
    case "mail":
      return (
        <div className="rw rw-list">
          <h5>Inbox</h5>
          <p><b>Mira</b>The prints came out well, look</p><p><b>Seed post</b>Your order is on its way</p><p><b>Library</b>Two books are due on Friday</p>
        </div>
      );
    default: {
      const a = apps[app];
      return (
        <div className="rw rw-any" style={{ background: `color-mix(in srgb, ${a.color} 26%, #fff)` }}>
          {app === "weather" ? <><Tree /><p><b>17°</b>Clear until the evening</p></> : <p><b>{a.name}</b>A made-up program, only here to be opened</p>}
        </div>
      );
    }
  }
}
