"use client";

import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { productLinks } from "@/lib/products";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { name: "About", href: "#about" },
  { name: "Featured", href: "#featured" },
  { name: "Work", href: "#work" },
  { name: "Stack", href: "#stack" },
  { name: "Contact", href: "#contact" },
];

export function Nav() {
  /** sections live on the home page, so from any other page their links go there first */
  const home = usePathname() === "/";
  const to = (hash: string) => (home ? hash : `/${hash}`);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-foreground/10 bg-background/70 backdrop-blur-xl"
          : ""
      }`}
    >
      <div className="flex items-center justify-between px-6 py-5 sm:px-12 lg:px-24">
        <a
          href={home ? "#top" : "/"}
          className="group relative flex items-center font-serif text-xl tracking-tight"
        >
          <span className="relative z-0 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-foreground/15 bg-background transition-all group-hover:scale-105 group-hover:border-foreground/40">
            <Image
              src="/logo-black.png"
              alt="Ryns logo"
              width={36}
              height={36}
              className="h-full w-full object-cover logo-light"
              priority
            />
            <Image
              src="/logo.png"
              alt=""
              width={36}
              height={36}
              className="absolute inset-0 h-full w-full object-cover logo-dark"
              aria-hidden
              priority
            />
          </span>
          <span className="relative z-10 -ml-3 transition-opacity group-hover:opacity-60">
            yns<span className="italic text-muted">.</span>
          </span>
        </a>
        <ul className="hidden items-center gap-1 rounded-full border border-foreground/10 bg-background/50 p-1 backdrop-blur md:flex">
          <ProductsMenu />
          {links.map((link) => (
            <li key={link.name} className="flex">
              <a
                href={to(link.href)}
                className="rounded-full px-3 lg:px-4 py-1.5 text-xs text-muted transition-all hover:bg-foreground/5 hover:text-foreground"
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <a
            href={to("#contact")}
            className="group hidden items-center gap-2 rounded-full border border-foreground bg-foreground px-4 py-1.5 text-xs sm:inline-flex text-background transition-all hover:bg-transparent hover:text-foreground"
          >
            Say hi
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-foreground/15 transition-colors hover:border-foreground/40 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-4.75rem)] overflow-y-auto px-6 sm:px-12 md:hidden"
          >
            <li className="border-t border-foreground/10 py-4">
              <div className="mb-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">Products</div>
              <div className="space-y-1">
                {productLinks.map((product) => (
                  <ProductLink key={product.name} product={product} onClick={() => setOpen(false)} />
                ))}
              </div>
            </li>
            {links.map((link) => (
              <li key={link.name} className="border-t border-foreground/10">
                <a
                  href={to(link.href)}
                  onClick={(e) => {
                    if (!home) return;
                    e.preventDefault();
                    setOpen(false);
                    // wait for the menu to collapse, then scroll
                    setTimeout(() => {
                      document.querySelector(link.href)?.scrollIntoView({ behavior: "smooth" });
                      history.replaceState(null, "", link.href);
                    }, 320);
                  }}
                  className="flex items-center justify-between py-4 font-serif text-2xl tracking-tight"
                >
                  {link.name}
                  <span className="text-sm text-muted">→</span>
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function ProductLink({ product, onClick }: { product: (typeof productLinks)[number]; onClick?: () => void }) {
  return (
    <a
      href={product.href}
      {...(product.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={onClick}
      className="group -mx-2 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-foreground/5 md:mx-0"
    >
      <span className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-lg">
        <Image src={product.logo} alt="" fill sizes="36px" className="object-contain" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-xl leading-tight tracking-tight md:text-lg">{product.name}</span>
        <span className="block text-xs text-muted">{product.line}</span>
      </span>
      {product.external && <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0 text-muted" />}
    </a>
  );
}

function ProductsMenu() {
  const ref = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPress = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onPress);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li
      ref={ref}
      className="relative flex"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="products-menu"
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs transition-all hover:bg-foreground/5 hover:text-foreground lg:px-4 ${
          open ? "bg-foreground/5 text-foreground" : "text-muted"
        }`}
      >
        Products
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="products-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full left-0 mt-3 w-72 rounded-2xl border border-foreground/10 bg-background p-2 shadow-xl shadow-black/10"
          >
            {productLinks.map((product) => (
              <ProductLink key={product.name} product={product} onClick={() => setOpen(false)} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
