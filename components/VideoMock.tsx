"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

/** Plays on its own, muted, while it is on screen. Sound only when the visitor asks for it. */
export function VideoMock({ name, src, poster }: { name: string; src: string; poster: string }) {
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
