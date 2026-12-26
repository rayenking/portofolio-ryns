"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Shield, Package, Layout, Bell, Bot, Music2, Smartphone, MessageSquare, Camera, Share2, Printer, Webhook, Wifi, Palette, Play, Pause, Volume2, VolumeX } from "lucide-react";

type FeaturedProject = {
  num: string;
  badge: string;
  icon: string;
  /** optional logo in /public; falls back to the `icon` letter */
  logo?: { src: string; className?: string };
  name: string;
  tagline: string;
  description: string;
  caseStudy: {
    heading: React.ReactNode;
    body: string;
  };
  stack: string[];
  features: { icon: React.ComponentType<{ className?: string }>; label: string; desc: string }[];
  cta: { primary: { label: string; href: string }; secondary?: { label: string; href: string } };
  mock: "island" | "carousel" | "duo" | "video";
  shots?: { src: string; label: string }[];
  /** for mock "video"; both files live in /public */
  video?: { src: string; poster: string };
  tint: string;
};

const projects: FeaturedProject[] = [
  {
    num: "01",
    badge: "SaaS · Live",
    icon: "n",
    logo: { src: "/logos/nabooth.png", className: "rounded-full bg-white" },
    name: "Nabooth",
    tagline: "Main Product",
    description:
      "A digital photobooth SaaS for events — run a pro booth on a tablet with templates, guest sessions, phone-as-camera pairing, and instant share via QR, WhatsApp, or email.",
    caseStudy: {
      heading: (
        <>
          A pro photobooth, <span className="italic">minus the cable chaos</span>.
        </>
      ),
      body: "Built for booth operators, brands, and venues who need the same polished setup at every event. Tablet booth flow (welcome → capture → strip), a phone that streams as the booth camera, branded templates on Pro, and a desktop Print Agent that bridges USB printers. Free to start, Pro billing via Tripay.",
    },
    stack: ["Next.js", "Go", "PostgreSQL", "LiveKit", "Cloudflare R2", "Tauri"],
    features: [
      { icon: Camera, label: "Tablet Booth", desc: "Welcome → capture → strip, guest sessions" },
      { icon: Smartphone, label: "Phone as Camera", desc: "Pair via QR, live stream to the booth" },
      { icon: Share2, label: "Instant Share", desc: "QR, WhatsApp, and email links" },
      { icon: Printer, label: "Print Agent", desc: "Tauri desktop bridge for USB printers" },
    ],
    cta: {
      primary: { label: "Try it live", href: "https://nabooth.id/en" },
      secondary: { label: "Pricing", href: "https://nabooth.id/en/pricing" },
    },
    mock: "carousel",
    shots: [
      { src: "/nabooth-1.png", label: "Home" },
      { src: "/nabooth-2.png", label: "Pricing" },
      { src: "/nabooth-3.png", label: "About" },
    ],
    tint: "from-pink-500/10 to-rose-500/10",
  },
  {
    num: "02",
    badge: "Open Source · MIT · New",
    icon: "r",
    logo: { src: "/logos/rynamic.png", className: "scale-[1.2]" },
    name: "Rynamic",
    tagline: "Latest",
    description:
      "A Dynamic Island for your Mac — notifications, live activities, media, quick tools, and a coding agent (OpenCode or Claude Code) in one small island at the top of the screen.",
    caseStudy: {
      heading: (
        <>
          The notch, turned into a <span className="italic">workspace</span>.
        </>
      ),
      body: "Rynamic replaces the built-in macOS banners with an island that grows when something happens: reply to messages inline, stack notifications like iPhone, drop files on a shelf for AirDrop, and chat with a coding agent without leaving what you're doing. Native Swift, themeable, MIT licensed.",
    },
    stack: ["Swift", "SwiftUI", "AppKit", "Accessibility API", "OpenCode", "Claude Code"],
    features: [
      { icon: Bell, label: "Notifications", desc: "Inline reply, stacking, history" },
      { icon: Music2, label: "Live Activities", desc: "Media, timers, charging, volume HUD" },
      { icon: Bot, label: "Coding Agent", desc: "Chat with OpenCode / Claude Code" },
      { icon: Package, label: "File Shelf", desc: "Drag in, AirDrop out" },
    ],
    cta: {
      primary: { label: "View on GitHub", href: "https://github.com/rayenking/rynamic" },
    },
    mock: "video",
    video: { src: "/rynamic-demo.mp4", poster: "/rynamic-demo.jpg" },
    tint: "from-sky-500/10 to-indigo-500/10",
  },
  {
    num: "03",
    badge: "Open Source · Self-hosted",
    icon: "d",
    logo: { src: "/logos/droidbeam.png", className: "scale-[1.2]" },
    name: "DroidBeam",
    tagline: "Infrastructure",
    description:
      "Turn any Android phone into a self-hosted SMS gateway. Send and receive SMS through a REST API, with a single-binary Go server, a live web dashboard, and webhooks.",
    caseStudy: {
      heading: (
        <>
          An SMS gateway from the phone <span className="italic">in your drawer</span>.
        </>
      ),
      body: "Paid SMS APIs are expensive and often don't reach local numbers well. DroidBeam pairs a Kotlin/Compose app with a Go server: multiple phones, dual SIM with automatic fallback, LAN-first with cloud failover, delivery reports, and HMAC-signed webhooks. One static binary with SQLite, about 13 MB as a Docker image.",
    },
    stack: ["Go", "SQLite", "Kotlin", "Jetpack Compose", "Docker"],
    features: [
      { icon: MessageSquare, label: "REST API", desc: "Send, receive, delivery reports" },
      { icon: Smartphone, label: "Multi-device, dual SIM", desc: "Per-message routing with fallback" },
      { icon: Webhook, label: "Webhooks", desc: "Status, incoming SMS, battery, HMAC" },
      { icon: Wifi, label: "LAN-first", desc: "Cloud failover when the LAN drops" },
    ],
    cta: {
      primary: { label: "View on GitHub", href: "https://github.com/rayenking/DroidBeam" },
      secondary: { label: "Download", href: "https://github.com/rayenking/DroidBeam/releases/latest" },
    },
    mock: "carousel",
    shots: [
      { src: "/droidbeam-dark.png", label: "Dashboard · Dark" },
      { src: "/droidbeam-light.png", label: "Dashboard · Light" },
    ],
    tint: "from-teal-500/10 to-emerald-500/10",
  },
  {
    num: "04",
    badge: "Open Source · macOS",
    icon: "w",
    name: "WhaRa",
    tagline: "Desktop App",
    description:
      "The original WhatsApp Web in a lightweight native macOS app. A compact Telegram-style layout, Theme Studio, and real Mac integration — no Electron, no unofficial client library.",
    caseStudy: {
      heading: (
        <>
          WhatsApp Web, with a <span className="italic">native Mac feel</span>.
        </>
      ),
      body: "WhaRa wraps the real web.whatsapp.com in the system WKWebView through Tauri 2, then adds a scoped, reversible UI layer on top: a single-pane compact mode down to 470 × 740, six themes with 13 color controls, unread counts in the menu bar, notifications, a global shortcut, and launch at login.",
    },
    stack: ["Rust", "Tauri 2", "WKWebView", "JavaScript"],
    features: [
      { icon: Layout, label: "Compact Mode", desc: "Single-pane layout for small windows" },
      { icon: Palette, label: "Theme Studio", desc: "6 looks, 13 color controls" },
      { icon: Bell, label: "Mac Integration", desc: "Menu bar, badges, global shortcut" },
      { icon: Shield, label: "Official Web Client", desc: "No reverse-engineered protocol" },
    ],
    cta: {
      primary: { label: "View on GitHub", href: "https://github.com/rayenking/WhaRa" },
      secondary: { label: "Download", href: "https://github.com/rayenking/WhaRa/releases/latest" },
    },
    mock: "duo",
    shots: [
      { src: "/whara-1.png", label: "Chat list" },
      { src: "/whara-2.png", label: "Conversation" },
    ],
    tint: "from-green-500/10 to-lime-500/10",
  },
];

export function Featured() {
  return (
    <section
      id="featured"
      className="relative scroll-mt-20 border-t border-foreground/10 px-6 py-24 sm:px-12 sm:py-32 lg:px-24"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16 flex items-center gap-4"
        >
          <span className="text-[10px] font-mono tracking-[0.2em] text-muted uppercase">
            § Featured
          </span>
          <span className="h-px flex-1 bg-foreground/10" />
          <span className="text-[10px] font-mono tracking-[0.2em] text-muted uppercase">
            {String(projects.length).padStart(2, "0")} Highlights
          </span>
        </motion.div>

        <div className="space-y-28 sm:space-y-36">
          {projects.map((project, i) => (
            <FeaturedRow key={project.name} project={project} reversed={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedRow({ project, reversed }: { project: FeaturedProject; reversed: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}
      >
        <a
          href={project.cta.primary.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block overflow-hidden rounded-2xl border border-foreground/10 bg-gradient-to-br from-foreground/[0.03] to-transparent p-8 transition-all hover:border-foreground/30 sm:p-12"
        >
          <div className={`absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${project.tint} blur-3xl transition-opacity group-hover:opacity-60`} />

          <div className="relative flex flex-col gap-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {project.logo ? (
                  <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl">
                    <Image
                      src={project.logo.src}
                      alt={`${project.name} logo`}
                      fill
                      sizes="44px"
                      className={`object-contain ${project.logo.className ?? ""}`}
                    />
                  </div>
                ) : (
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-foreground/10 bg-background font-serif text-lg italic">
                    {project.icon}
                  </div>
                )}
                <div>
                  <div className="font-mono text-xs tracking-wider text-muted uppercase">
                    {project.badge}
                  </div>
                  <div className="font-serif text-2xl tracking-tight">{project.name}</div>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 text-muted transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-foreground" />
            </div>

            {project.mock === "video" && project.video ? (
              <VideoMock name={project.name} {...project.video} />
            ) : project.mock === "island" ? (
              <IslandMock />
            ) : project.mock === "duo" ? (
              <DuoMock name={project.name} shots={project.shots ?? []} />
            ) : (
              <CarouselMock name={project.name} shots={project.shots ?? []} />
            )}

            <p className="max-w-lg text-base leading-relaxed text-muted">{project.description}</p>

            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-foreground/10 bg-background/60 px-3 py-1 text-xs font-mono text-muted backdrop-blur"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </a>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}
      >
        <div className="sticky top-24 space-y-8">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-mono tracking-widest text-muted uppercase">
              <span>→ {project.tagline}</span>
              <span className="h-px w-6 bg-muted/40" />
              <span>{project.num}</span>
            </div>
            <h3 className="font-serif text-3xl leading-[1.1] tracking-tight sm:text-4xl">
              {project.caseStudy.heading}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted">{project.caseStudy.body}</p>
          </div>

          <div className="space-y-3">
            {project.features.map((feat, i) => (
              <motion.div
                key={feat.label}
                initial={{ opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex items-start gap-4 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4"
              >
                <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-foreground/10 bg-background">
                  <feat.icon className="h-3.5 w-3.5 text-foreground" />
                </div>
                <div>
                  <div className="text-sm font-medium">{feat.label}</div>
                  <div className="text-xs text-muted">{feat.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col gap-3 pt-4 sm:flex-row">
            <a
              href={project.cta.primary.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-foreground bg-foreground px-5 py-3 text-sm text-background transition-colors hover:bg-foreground/90"
            >
              {project.cta.primary.label}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            {project.cta.secondary && (
              <a
                href={project.cta.secondary.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/20 px-5 py-3 text-sm transition-colors hover:border-foreground/50"
              >
                {project.cta.secondary.label}
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** Plays on its own, muted, while it is on screen. Sound only when the visitor asks for it. */
function VideoMock({ name, src, poster }: { name: string; src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  /** the visitor paused it (or prefers less motion), so scrolling must not start it again */
  const held = useRef(false);
  const [source, setSource] = useState(src);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    held.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (!held.current) video.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, [source]);

  /** the card is a link, so a press on a control must stay here */
  const press = (act: (video: HTMLVideoElement) => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (ref.current) act(ref.current);
  };

  const togglePlay = press((video) => {
    held.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });

  const toggleSound = press((video) => {
    video.muted = !video.muted;
    if (video.muted) return;
    held.current = false;
    video.currentTime = 0;
    video.play().catch(() => {});
  });

  /** Safari refuses video from hosts that don't send it in ranges; a whole copy always plays */
  const loadWhole = async () => {
    if (source !== src) return;
    const res = await fetch(src).catch(() => null);
    if (res?.ok) setSource(URL.createObjectURL(await res.blob()));
  };

  const control =
    "inline-flex h-8 items-center gap-1.5 rounded-full bg-black/70 px-3 font-mono text-[10px] tracking-wider text-white uppercase backdrop-blur transition-colors hover:bg-black/90";

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-foreground/10 bg-stone-950">
      <video
        ref={ref}
        src={source}
        poster={poster}
        aria-label={`${name} demo video`}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onError={loadWhole}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* on top, since the film's own words sit at the bottom */}
      <div className="absolute top-2 right-2 z-10 flex gap-1.5 sm:top-3 sm:right-3">
        <button type="button" onClick={togglePlay} aria-label={playing ? "Pause video" : "Play video"} className={control}>
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </button>
        <button type="button" onClick={toggleSound} aria-label={muted ? "Turn sound on" : "Turn sound off"} className={control}>
          {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          {muted ? "Sound" : "Mute"}
        </button>
      </div>
    </div>
  );
}

function IslandMock() {
  const states = [
    { title: "Telegram · Zoro", body: "deploy udah beres? 🚀", icon: Bell, accent: "bg-sky-400", soft: "bg-sky-400/20" },
    { title: "Claude Code", body: "Refactored 4 files · tests passing", icon: Bot, accent: "bg-orange-400", soft: "bg-orange-400/20" },
    { title: "Now Playing", body: "Lo-fi beats · 2:14", icon: Music2, accent: "bg-pink-400", soft: "bg-pink-400/20" },
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % states.length), 2800);
    return () => clearInterval(t);
  }, [states.length]);

  const current = states[index];

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-foreground/10 bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950">
      <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_30%_80%,rgba(56,189,248,0.35),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(129,140,248,0.35),transparent_40%)]" />

      {/* menu bar */}
      <div className="relative flex items-center justify-between px-4 py-1.5 font-mono text-[9px] text-white/60">
        <span>Finder &nbsp; File &nbsp; Edit &nbsp; View</span>
        <span>100% ▮ &nbsp; Mon 09:41</span>
      </div>

      {/* island */}
      <div className="absolute left-1/2 top-1 flex w-[85%] max-w-[300px] -translate-x-1/2 justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ width: "40%", height: 26, opacity: 0.8 }}
            animate={{ width: "100%", height: 64, opacity: 1 }}
            exit={{ width: "40%", height: 26, opacity: 0.8 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 overflow-hidden rounded-[22px] bg-black px-4 shadow-2xl shadow-black/60 ring-1 ring-white/10"
          >
            <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${current.soft}`}>
              <current.icon className="h-4 w-4 text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-medium text-white">{current.title}</span>
              <span className="block truncate text-[10px] text-white/60">{current.body}</span>
            </span>
            <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${current.accent}`} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* dock hint */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-xl border border-white/10 bg-white/10 p-1.5 backdrop-blur">
        {["bg-sky-400/80", "bg-emerald-400/80", "bg-orange-400/80", "bg-pink-400/80", "bg-violet-400/80"].map((c) => (
          <span key={c} className={`h-5 w-5 rounded-md ${c}`} />
        ))}
      </div>
    </div>
  );
}

function CarouselMock({ name, shots: slides }: { name: string; shots: { src: string; label: string }[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 3200);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-foreground/10 bg-stone-100 dark:bg-stone-900">
      {/* Corner frame accents */}
      <div className="pointer-events-none absolute inset-2 z-20 rounded-lg">
        <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-white/40" />
        <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-white/40" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-white/40" />
        <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-white/40" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={slides[index].src}
            alt={`${name} ${slides[index].label}`}
            fill
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover object-top"
            priority={index === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Label tag */}
      <div className="absolute bottom-3 left-3 z-10 flex gap-1.5">
        <span className="rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white tracking-wider uppercase backdrop-blur">
          ● {name}
        </span>
        <motion.span
          key={`label-${index}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-mono text-white tracking-wider uppercase backdrop-blur"
        >
          {slides[index].label}
        </motion.span>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-3 right-3 z-10 flex gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1 rounded-full transition-all ${
              i === index ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function DuoMock({ name, shots }: { name: string; shots: { src: string; label: string }[] }) {
  return (
    <div className="relative flex aspect-video items-center justify-center gap-4 overflow-hidden rounded-xl border border-foreground/10 bg-gradient-to-br from-emerald-950 via-stone-900 to-green-950 px-6 sm:gap-6">
      <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_20%_20%,rgba(74,222,128,0.25),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(163,230,53,0.2),transparent_40%)]" />
      {shots.map((shot, i) => (
        <motion.div
          key={shot.src}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: i === 0 ? 8 : -8 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15 * i, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[86%] aspect-[470/740] overflow-hidden rounded-lg shadow-2xl shadow-black/60 ring-1 ring-white/10"
        >
          <Image
            src={shot.src}
            alt={`${name} ${shot.label}`}
            fill
            sizes="(max-width: 1024px) 40vw, 260px"
            className="object-cover object-top"
          />
        </motion.div>
      ))}
      <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-mono tracking-wider text-white uppercase backdrop-blur">
        ● Compact mode · 470 × 740
      </span>
    </div>
  );
}
