"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

const apps = {
  rynamic: lazy(() => import("./live/rynamic")),
  rynbar: lazy(() => import("./live/rynbar")),
};
export type LiveApp = keyof typeof apps;

/** The app itself to click around in. Its code only loads once the visitor comes near it. */
export function LivePreview({ app, note }: { app: LiveApp; note: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const App = apps[app];

  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "400px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const room = <div className={`live-room ${app}`}>Loading the live preview…</div>;
  return (
    <div ref={box}>
      {near ? (
        <Suspense fallback={room}>
          <App />
        </Suspense>
      ) : (
        room
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted">{note}</p>
    </div>
  );
}
