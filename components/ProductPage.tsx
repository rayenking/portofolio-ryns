import Image from "next/image";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { Footer } from "./Footer";
import { LivePreview, type LiveApp } from "./LivePreview";
import { Nav } from "./Nav";
import { ProductLogo } from "./ProductLogo";
import { Reveal } from "./Reveal";
import { VideoMock } from "./VideoMock";
import { products, type ProductLinks } from "@/lib/products";

export type Product = {
  links: ProductLinks;
  /** its live preview, which also names the colours of the page (globals.css) */
  app: LiveApp;
  headline: React.ReactNode;
  intro: string;
  /** what the main button says, which downloads the app or opens the site, and the small line under it */
  button: string;
  file: string;
  /** what is on its way, said once under the first buttons: words only, there is nothing to press yet */
  soon?: string;
  facts: { label: string; value: string }[];
  /** what the live preview is, under it */
  live: string;
  video?: { src: string; poster: string };
  features: { icon: React.ComponentType<{ className?: string }>; label: string; desc: string }[];
  scenes: { src: string; width: number; height: number; alt: string; title: string; body: string }[];
  /** the heading over the steps, when there is nothing to install */
  start?: string;
  install: { title: string; body: string }[];
  /** what people meet on the first start, and what is good to know before */
  notes: { title: string; body: string }[];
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
  const { download, site, repo, pricing } = product.links;
  const away = { target: "_blank", rel: "noopener noreferrer" };
  const quiet =
    "group inline-flex items-center justify-center gap-2 rounded-lg border border-foreground/20 px-6 py-3 text-sm transition-colors hover:border-foreground/50";
  const out = <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />;
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={download ?? site}
          {...(download ? {} : away)}
          className="group inline-flex items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-6 py-3 text-sm text-on-brand transition-opacity hover:opacity-90"
        >
          {product.button}
          {download ? <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" /> : out}
        </a>
        {tryIt && (
          <a href="#try" className={quiet}>
            Try it here
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
        )}
        {repo && (
          <a href={repo} {...away} className={quiet}>
            View on GitHub
            {out}
          </a>
        )}
        {pricing && (
          <a href={pricing} {...away} className={quiet}>
            See the plans
            {out}
          </a>
        )}
      </div>
      <p className="mt-4 font-mono text-xs text-muted">{product.file}</p>
    </div>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const { links } = product;
  const others = products.filter((other) => other.page !== links.page);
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
                <ProductLogo product={links} size={56} className="h-14 w-14 rounded-2xl" alt={`${links.name} logo`} priority />
                <span className="font-serif text-3xl tracking-tight">{links.name}</span>
              </div>
              <h1 className="font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">{product.headline}</h1>
              <p className="mt-8 max-w-xl text-base leading-relaxed text-foreground/80 sm:text-lg">{product.intro}</p>
              <div className="mt-10">
                <Buttons product={product} tryIt />
              </div>
              {product.soon && (
                <p className="mt-8 max-w-xl border-l-2 border-brand pl-4 text-sm leading-relaxed text-foreground/80">
                  <span className="mb-1 block font-mono text-[10px] tracking-[0.2em] text-brand uppercase">Coming soon</span>
                  {product.soon}
                </p>
              )}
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

      {product.video && (
        <section id="film" className={`${section} ${space}`}>
          <div className="mx-auto max-w-6xl">
            <Eyebrow>The film</Eyebrow>
            <Reveal>
              <VideoMock name={links.name} {...product.video} />
            </Reveal>
          </div>
        </section>
      )}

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
          <Eyebrow>{product.start ?? "Install"}</Eyebrow>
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

          <Reveal className="mt-24 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {others.map((other) => (
              <a
                key={other.page}
                href={other.page}
                className="group flex items-center gap-4 rounded-2xl border border-foreground/10 bg-card p-6 transition-all hover:border-foreground/30 sm:p-8"
              >
                <ProductLogo product={other} size={44} className="h-11 w-11 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-2xl tracking-tight">{other.name}</span>
                  <span className="block text-sm text-muted">{other.line}</span>
                </span>
                <span className="text-muted transition-transform group-hover:translate-x-1">→</span>
              </a>
            ))}
          </Reveal>

          <Footer />
        </div>
      </section>
    </main>
  );
}
