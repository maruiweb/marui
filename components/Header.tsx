"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AnareusLink } from "@/components/AnareusLink";
import { DistributorBadge } from "@/components/DistributorBadge";
import { SoundToggle } from "@/components/SoundToggle";
import { useSmoothScroll } from "@/components/SiteShell";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const reduced = useReducedMotion();
  const scroll = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!scroll) return;
    if (open) scroll.stop();
    else scroll.start();
  }, [open, scroll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
        scrolled || open
          ? "border-line bg-bg/95"
          : "border-transparent bg-transparent"
      }`}
    >
      <a href="#obsah" className="skip-link">
        Přeskočit na obsah
      </a>
      <div className="mx-auto flex max-w-[1680px] items-center gap-3 px-5 py-3 md:px-10">
        <button
          type="button"
          className="-ml-2 inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-[10px] tracking-[0.2em] text-text uppercase xl:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Zavřít" : "Menu"}
        </button>
        <a href="#hero" className="font-display text-lg tracking-tight text-text uppercase">
          {cs.brand.wordmark}
        </a>
        <nav aria-label="Sekce" className="mx-auto hidden items-center gap-5 xl:flex xl:gap-7">
          {cs.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase hover:text-text"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-4 xl:flex">
          <SoundToggle />
          <AnareusLink href={cs.links.catalog} campaign="header" className={ctaClass}>
            {cs.cta.buy}
          </AnareusLink>
        </div>
        <AnareusLink href={cs.links.catalog} campaign="header" className={`${ctaClass} ml-auto px-3 xl:hidden`}>
          Koupit
        </AnareusLink>
      </div>
      <div className="mx-auto hidden max-w-[1680px] items-center justify-between gap-4 px-5 pb-3 md:px-10 xl:flex">
        <DistributorBadge />
        <p className="jp text-xs tracking-[0.3em] text-muted">{cs.brand.jpWordmark}</p>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id={menuId}
            aria-label="Sekce"
            data-lenis-prevent
            initial={reduced === false ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced === false ? { opacity: 0, y: -8 } : undefined}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="absolute inset-x-0 top-full z-50 border-b border-line bg-bg px-5 py-6 xl:hidden"
          >
            <ul className="flex flex-col">
              {cs.nav.map((item) => (
                <li key={item.href} className="border-t border-line">
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center py-3 font-mono text-[12px] tracking-[0.18em] text-text uppercase"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5">
              <DistributorBadge />
              <SoundToggle />
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
