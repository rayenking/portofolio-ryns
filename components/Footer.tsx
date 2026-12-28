import Image from "next/image";

export function Footer() {
  return (
    <div className="mt-32 flex flex-col items-start justify-between gap-4 border-t border-foreground/10 pt-8 text-[10px] font-mono tracking-widest text-muted uppercase sm:flex-row sm:items-center">
      <span className="flex items-center gap-2">
        <span className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-foreground/15 bg-background">
          <Image
            src="/logo-black.png"
            alt="Ryns logo"
            width={24}
            height={24}
            className="h-full w-full object-cover logo-light"
          />
          <Image
            src="/logo.png"
            alt=""
            width={24}
            height={24}
            className="absolute inset-0 h-full w-full object-cover logo-dark"
            aria-hidden
          />
        </span>
        <span>© {new Date().getFullYear()} Ryns · rayenking</span>
      </span>
      <span className="flex items-center gap-3">
        <span>Next.js</span>
        <span>×</span>
        <span>Tailwind</span>
        <span>×</span>
        <span>Framer Motion</span>
      </span>
    </div>
  );
}
