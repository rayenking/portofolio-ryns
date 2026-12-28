import type { Metadata } from "next";
import { AppWindow, Bell, BookOpen, Bot, Feather, PanelBottom } from "lucide-react";
import { ProductPage, type Product } from "@/components/ProductPage";
import { rynamic, rynbar } from "@/lib/products";

const title = "Rynbar — a taskbar for Windows 11";
const description =
  "A free, open source taskbar for Windows 11 that you arrange yourself, with your coding agent, your music and panels of its own. Native Rust, one small file.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: rynbar.page },
  openGraph: { title, description, url: rynbar.page, images: ["/rynbar-demo.jpg"], type: "website" },
  twitter: { card: "summary_large_image" },
};

const product: Product = {
  links: rynbar,
  app: "rynbar",
  headline: (
    <>
      A taskbar for Windows 11 that you <span className="text-brand italic">arrange yourself</span>.
    </>
  ),
  intro:
    "The same pill is a coding agent at work, a song, or a question to answer. Click it and it becomes the panel. The rest of the bar goes where you drag it.",
  button: "Download for Windows",
  file: "Rynbar.exe · about 3.4 MB · no installer",
  facts: [
    { label: "Price", value: "Free, open source (MIT)" },
    { label: "Needs", value: "Windows 11, 64-bit Intel or AMD" },
    { label: "Memory", value: "16 to 40 MB in use" },
    { label: "Written in", value: "Rust" },
    { label: "Languages", value: "English, Indonesian" },
  ],
  live: "Made for this page from the program’s own sizes and colours, with made-up apps, windows and chats. It is not the program itself: nothing you type or press here leaves your browser. Right click works too.",
  video: { src: "/rynbar-demo.mp4", poster: "/rynbar-demo.jpg" },
  features: [
    { icon: PanelBottom, label: "Yours to arrange", desc: "Islands, one bar from edge to edge, or a dock. Drag Start, the pill, the status and the clock to the left, the middle or the right." },
    { icon: Bot, label: "Coding agents", desc: "See what Claude Code, OpenCode or Antigravity CLI is doing, write to it, and allow or deny what it asks for." },
    { icon: AppWindow, label: "Start, Alt+Tab, Win+V", desc: "A Start menu with search, live pictures of every window, and the last 40 things you copied." },
    { icon: Bell, label: "Music and alerts", desc: "What plays, in the colour of its cover, and short alerts for Caps Lock, mute, the charger and a low battery." },
    { icon: BookOpen, label: "Quran", desc: "A verse of the day, a reader and 16 reciters, with the word being read in colour for most of them. Off until you switch it on." },
    { icon: Feather, label: "Light", desc: "One native file with no browser inside. No account, no server of its own." },
  ],
  scenes: [
    { src: "/products/rynbar-shapes.webp", width: 1600, height: 638, alt: "The bar as islands, one bar and a dock, light and dark", title: "Three shapes, light or dark.", body: "Begin with one of three arrangements or drag every part yourself. It follows the theme of Windows if you like, and steps aside for full-screen games and films." },
    { src: "/products/rynbar-code.webp", width: 1600, height: 693, alt: "The panel of a chat that asks to run a command, light and dark", title: "Answer your agent from the bar.", body: "The pill turns orange when an agent waits for you. Open it to see the whole request, then allow or deny it. Nothing is ever allowed by itself." },
    { src: "/products/rynbar-start.webp", width: 1600, height: 857, alt: "The Start menu of Rynbar", title: "A Start menu of its own.", body: "Pinned apps, what plays, and a search over your apps and the pages of the Windows settings. Six Start icons to choose from, one of them a picture of your own." },
    { src: "/products/rynbar-panels.webp", width: 1600, height: 1054, alt: "The quick panel, the calendar with notifications, and the last things copied", title: "Panels for the rest.", body: "Wi-Fi, Bluetooth, brightness and the volume of every app in one, your notifications above the calendar in another, and a clipboard you can search." },
    { src: "/products/rynbar-switch.webp", width: 1600, height: 858, alt: "Alt+Tab with a picture of every window", title: "Alt+Tab with live pictures.", body: "Every window as it looks right now, the one used last first. It works while Rynbar stands in place of the Windows taskbar, and has its own switch." },
  ],
  install: [
    { title: "Download Rynbar.exe", body: "Put it in a folder where it can stay. There is nothing else to install." },
    { title: "Open it", body: "The bar shows above the Windows taskbar, and nothing of Windows is changed." },
    { title: "Make it your taskbar, if you like it", body: "Right click on the bar and choose “Replace the Windows taskbar”. The Windows taskbar comes back when Rynbar ends, also after a crash." },
  ],
  notes: [
    { title: "Windows may warn you the first time", body: "Rynbar is not code-signed, so you may see “Windows protected your PC”. Press “More info”, then “Run anyway”. With Smart App Control on, Windows may block it altogether." },
    { title: "It is a first version", body: "So far it has run on one computer, with Windows 11 25H2, and it works on the main screen only. What is still missing is listed on GitHub." },
    { title: "To remove it", body: "Switch off “Start with Windows” in its settings, quit Rynbar and delete the file. If you connected Claude Code, run Rynbar.exe --disconnect first." },
  ],
  sibling: rynamic,
};

export default function Page() {
  return <ProductPage product={product} />;
}
