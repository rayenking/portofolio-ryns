"use client";

import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";

const apps = {
  nabooth: lazy(() => import("./live/nabooth")),
  rynamic: lazy(() => import("./live/rynamic")),
  rynbar: lazy(() => import("./live/rynbar")),
};
export type LiveApp = keyof typeof apps;

/** A preview that fails to load or breaks must not take the page with it. */
class Guard extends Component<{ app: LiveApp; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className={`live-room ${this.props.app}`} role="alert">
        <p>
          The live preview didn’t load.{" "}
          <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => location.reload()}>
            Load the page again
          </button>
        </p>
      </div>
    );
  }
}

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
        <Guard app={app}>
          <Suspense fallback={room}>
            <App />
          </Suspense>
        </Guard>
      ) : (
        room
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted">{note}</p>
    </div>
  );
}
