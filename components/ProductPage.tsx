import Image from "next/image";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { Footer } from "./Footer";
import { LivePreview, type LiveApp } from "./LivePreview";
import { Nav } from "./Nav";
import { Reveal } from "./Reveal";
import { VideoMock } from "./VideoMock";

type Link = { name: string; line: string; logo: string; page: string; repo: string; download: string };

export type Product = {
  links: Link;
  /** its live preview, which also names the colours of the page (globals.css) */
  app: LiveApp;
  headline: React.ReactNode;
  intro: string;
  /** what the download button says, and the small line under it */
  button: string;
  file: string;
  facts: { label: string; value: string }[];
  /** what the live preview is, under it */
  live: string;
  video: { src: string; poster: string };
  features: { icon: React.ComponentType<{ className?: string }>; label: string; desc: string }[];
  scenes: { src: string; width: number; height: number; alt: string; title: string; body: string }[];
  install: { title: string; body: string }[];
  /** what people meet on the first start, and what is good to know before */
  notes: { title: string; body: string }[];
  /** the other product */
  sibling: Link;
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <Reveal className="mb-12 flex items-center gap-4 sm:mb-16">
      <h2 className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">§ {children}</h2>
      <span className="h-px flex-1 bg-foreground/10" />
    </Reveal>
  );
}

function Buttons({ product, tryIt }: { product: Product; tryIt?: boolean }) {
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={product.links.download}
          className="group inline-flex items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-6 py-3 text-sm text-on-brand transition-opacity hover:opacity-90"
        >
          {product.button}
          <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
        </a>
        {tryIt && (
          <a
            href="#try"
            className="group inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/20 px-6 py-3 text-sm transition-colors hover:border-foreground/50"
          >
            Try it here
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
        )}
        <a
          href={product.links.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/20 px-6 py-3 text-sm transition-colors hover:border-foreground/50"
        >
          View on GitHub
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
      <p className="mt-4 font-mono text-xs text-muted">{product.file}</p>
    </div>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const { links, sibling } = product;
  const section = "relative scroll-mt-20 border-t border-foreground/10 px-6 pt-24 sm:px-12 sm:pt-32 lg:px-24";
  const space = "pb-24 sm:pb-32";

  return (
    <main className="relative" data-product={product.app}>
      <Nav />

      <header className="relative overflow-hidden px-6 pt-36 pb-16 sm:px-12 sm:pt-44 sm:pb-20 lg:px-24">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-8">
              <div className="mb-8 flex items-center gap-4">
                <span className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl">
                  <Image src={links.logo} alt={`${links.name} logo`} fill sizes="56px" className="scale-[1.2] object-contain" priority />
                </span>
                <span className="font-serif text-3xl tracking-tight">{links.name}</span>
              </div>
              <h1 className="font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">{product.headline}</h1>
              <p className="mt-8 max-w-xl text-base leading-relaxed text-foreground/80 sm:text-lg">{product.intro}</p>
              <div className="mt-10">
                <Buttons product={product} tryIt />
              </div>
            </Reveal>
            <Reveal delay={0.15} className="lg:col-span-4 lg:self-end">
              <dl className="space-y-3 text-sm lg:border-l lg:border-foreground/10 lg:pl-8">
                {product.facts.map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-6 border-b border-foreground/10 pb-3 last:border-0">
                    <dt className="text-muted">{fact.label}</dt>
                    <dd className="text-right">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <section id="try" aria-label={`${links.name}, live preview`} className="mt-16 scroll-mt-24 sm:mt-20">
            <LivePreview app={product.app} note={product.live} />
          </section>
        </div>
      </header>

      <section id="film" className={`${section} ${space}`}>
        <div className="mx-auto max-w-6xl">
          <Eyebrow>The film</Eyebrow>
          <Reveal>
            <VideoMock name={links.name} {...product.video} />
          </Reveal>
        </div>
      </section>

      <section id="features" className={`${section} ${space}`}>
        <div className="mx-auto max-w-6xl">
          <Eyebrow>What it does</Eyebrow>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.features.map((feature, i) => (
              <Reveal
                key={feature.label}
                delay={(i % 3) * 0.06}
                className="rounded-2xl border border-foreground/10 bg-card p-6"
              >
                <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-md bg-brand text-on-brand">
                  <feature.icon className="h-4 w-4" />
                </div>
                <h3 className="font-serif text-2xl tracking-tight">{feature.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="look" className={`${section} ${space}`}>
        <div className="mx-auto max-w-6xl">
          <Eyebrow>A closer look</Eyebrow>
          <div className="space-y-20 sm:space-y-28">
            {product.scenes.map((scene, i) => (
              <Reveal key={scene.src} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-16">
                <div className={`lg:col-span-8 ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image
                    src={scene.src}
                    alt={scene.alt}
                    width={scene.width}
                    height={scene.height}
                    className="h-auto w-full rounded-2xl border border-foreground/10"
                  />
                </div>
                <div className={`lg:col-span-4 ${i % 2 ? "lg:order-1" : ""}`}>
                  <h3 className="font-serif text-3xl leading-[1.1] tracking-tight sm:text-4xl">{scene.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted">{scene.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="install" className={`${section} pb-12`}>
        <div className="mx-auto max-w-6xl">
          <Eyebrow>Install</Eyebrow>
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-7">
              <ol className="space-y-8">
                {product.install.map((step, i) => (
                  <li key={step.title} className="flex gap-6">
                    <span className="font-serif text-4xl leading-none text-muted italic">{i + 1}</span>
                    <div>
                      <h3 className="text-base font-medium">{step.title}</h3>
                      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-12">
                <Buttons product={product} />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="space-y-6 rounded-2xl border border-foreground/10 bg-card p-6 sm:p-8">
                <div className="font-mono text-[10px] tracking-widest text-muted uppercase">→ Good to know</div>
                {product.notes.map((note) => (
                  <div key={note.title}>
                    <h3 className="text-sm font-medium">{note.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{note.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-24">
            <a
              href={sibling.page}
              className="group flex items-center gap-4 rounded-2xl border border-foreground/10 bg-card p-6 transition-all hover:border-foreground/30 sm:p-8"
            >
              <span className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl">
                <Image src={sibling.logo} alt="" fill sizes="44px" className="scale-[1.2] object-contain" />
              </span>
              <span className="flex-1">
                <span className="block font-serif text-2xl tracking-tight">{sibling.name}</span>
                <span className="block text-sm text-muted">{sibling.line}</span>
              </span>
              <span className="text-muted transition-transform group-hover:translate-x-1">→</span>
            </a>
          </Reveal>

          <Footer />
        </div>
      </section>
    </main>
  );
}
