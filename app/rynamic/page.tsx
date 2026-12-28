import type { Metadata } from "next";
import { Bell, BookOpen, Bot, Music2, Package, Wrench } from "lucide-react";
import { ProductPage, type Product } from "@/components/ProductPage";
import { rynamic, rynbar } from "@/lib/products";

const title = "Rynamic — a Dynamic Island for your Mac";
const description =
  "A free, open source Dynamic Island for macOS: notifications you can answer, live activities, music, a file shelf and your coding agent. Native Swift.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: rynamic.page },
  openGraph: { title, description, url: rynamic.page, images: ["/rynamic-demo.jpg"], type: "website" },
  twitter: { card: "summary_large_image" },
};

const product: Product = {
  links: rynamic,
  app: "rynamic",
  headline: (
    <>
      A Dynamic Island <span className="text-brand italic">for your Mac</span>.
    </>
  ),
  intro:
    "Notifications from every app in one small island at the top of the screen, in the notch or without one. It also holds your music, calls, timers, files and a chat with your coding agent.",
  button: "Download for Mac",
  file: "Rynamic.dmg · about 9 MB · Apple Silicon and Intel",
  facts: [
    { label: "Price", value: "Free, open source (MIT)" },
    { label: "Needs", value: "macOS 14 or later" },
    { label: "Runs on", value: "Apple Silicon and Intel" },
    { label: "Written in", value: "Swift" },
  ],
  live: "Made for this page from the app’s own sizes and colours, with made-up songs, messages and files. It is not the app itself: nothing you type or press here leaves your browser. A few things only a Mac can do.",
  video: { src: "/rynamic-demo.mp4", poster: "/rynamic-demo.jpg" },
  features: [
    { icon: Bell, label: "Notifications", desc: "Read, open and reply without leaving what you are doing. Messages from the same person stack up like on iPhone." },
    { icon: Music2, label: "Live activities", desc: "Music, calls, timers and screen recording stay in view as a small pill that fills with colour." },
    { icon: Bot, label: "Coding agent", desc: "Chat with OpenCode or Claude Code, see what it reads, edits and runs, and answer when it asks. Off until you turn it on." },
    { icon: Package, label: "File shelf", desc: "Drop files on the island to hold them, drag them out later, or send them with AirDrop." },
    { icon: Wrench, label: "Quick tools", desc: "Screenshots, screen recording, a colour picker, a timer, your calendar and a camera mirror." },
    { icon: BookOpen, label: "Quran", desc: "A verse of the day, a reader and 16 reciters, with the word being read highlighted. Off until you turn it on." },
  ],
  scenes: [
    { src: "/products/rynamic-layouts.webp", width: 1600, height: 569, alt: "The Flow, Tiles and Classic layouts", title: "Pick a layout.", body: "Flow fills the island with colour, Tiles shows everything at a glance, and Classic is the original. All three have the same features, and you can switch any time." },
    { src: "/products/rynamic-reply.webp", width: 1080, height: 660, alt: "Notifications in the island, with a reply button", title: "Answer from the island.", body: "Read a message, reply to it or clear it right where it arrives. Reply works for apps that support it, such as Messages and WhatsApp." },
    { src: "/products/rynamic-agent.webp", width: 1096, height: 744, alt: "Pills showing what the coding agent is doing", title: "Your coding agent, live.", body: "A colour and a movement for each kind of work, so one look tells you whether it is thinking, editing, running something or waiting for you." },
    { src: "/products/rynamic-tiles.webp", width: 1080, height: 720, alt: "Home in the Tiles layout", title: "Everything at a glance.", body: "The song, a timer, your next event, volume and brightness on one page. Drag a level tile up or down to set it." },
    { src: "/products/rynamic-settings.webp", width: 1600, height: 1244, alt: "The settings window with a live preview", title: "Settings that show you the result.", body: "Shape, size, colours and alerts, with a live preview of the island on top while you change them." },
  ],
  install: [
    { title: "Download Rynamic.dmg", body: "Open it and drag Rynamic to Applications." },
    { title: "Open it, then allow it", body: "macOS blocks it the first time. Go to System Settings → Privacy & Security and press “Open Anyway”." },
    { title: "Give it Full Disk Access", body: "Rynamic reads your notifications from Notification Center, which needs this permission. Turn it on in Privacy & Security, then reopen Rynamic." },
  ],
  notes: [
    { title: "Why macOS blocks it at first", body: "Rynamic is not notarized by Apple. The code is open, and you can also build it yourself from GitHub." },
    { title: "Permissions", body: "Accessibility is for instant notifications and for Open and Reply. Calendars, Camera and Screen Recording are optional, each for its own feature." },
    { title: "After an update", body: "If macOS asks for the permissions again, remove Rynamic from the list and add it back." },
  ],
  sibling: rynbar,
};

export default function Page() {
  return <ProductPage product={product} />;
}
