"use client";

import { useEffect, useRef, useState } from "react";
import { AnareusLink } from "@/components/AnareusLink";
import { Icon } from "@/components/Icon";
import { HudFrame } from "@/components/hud/HudFrame";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { useReducedMotion } from "@/lib/useReducedMotion";

function useInView<T extends Element>(enabled: boolean) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enabled]);
  return [ref, inView] as const;
}

function CountNumber({ value, run, delay }: { value: number; run: boolean; delay: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const begin = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - begin) / 600));
      setShown(Math.max(0, Math.round(value * (1 - (1 - t) ** 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value, delay]);
  return <>{String(shown).padStart(2, "0")}</>;
}

export function Gear() {
  const reduced = useReducedMotion();
  const animated = reduced === false;
  const [reasonsRef, reasonsInView] = useInView<HTMLOListElement>(animated);
  const [tilesRef, tilesInView] = useInView<HTMLUListElement>(animated);

  return (
    <section id={cs.gear.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading index={cs.gear.index} code={cs.gear.code} title={cs.gear.title} lead={cs.gear.lead} />

      <ul ref={tilesRef} className="mx-auto mt-14 grid max-w-[1680px] grid-cols-2 gap-3 px-5 md:gap-4 md:px-10 lg:grid-cols-4">
        {cs.gear.categories.map((item) => (
          <li key={item.name}>
            <AnareusLink href={item.href} campaign={cs.gear.campaign} className="group block h-full outline-none">
              <HudFrame hoverSignal className="flex h-full min-h-36 flex-col justify-between bg-panel p-4 md:min-h-44 md:p-5">
                <span className="text-text transition-colors duration-300 group-hover:text-signal">
                  <Icon name={item.icon} size={40} className="icon-hover" drawn={animated ? tilesInView : undefined} />
                </span>
                <div className="mt-8 flex items-end justify-between gap-4">
                  <h3 className="font-display text-lg leading-tight tracking-tight text-text uppercase md:text-2xl">{item.name}</h3>
                  <span aria-hidden className="relative block h-5 w-6 shrink-0 overflow-hidden font-mono text-base text-muted">
                    <span className="absolute inset-0 transition-transform duration-300 group-hover:translate-x-full">→</span>
                    <span className="absolute inset-0 -translate-x-full text-signal transition-transform duration-300 group-hover:translate-x-0">
                      →
                    </span>
                  </span>
                </div>
              </HudFrame>
            </AnareusLink>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-20 max-w-[1680px] px-5 md:px-10">
        <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">{cs.gear.reasonsTitle}</p>
      </div>
      <ol ref={reasonsRef} className="mx-auto mt-6 grid max-w-[1680px] gap-4 px-5 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        {cs.gear.reasons.map((reason, index) => (
          <li key={reason.title} className="border border-line bg-gunmetal p-5">
            <div className="flex items-start justify-between gap-4">
              <span className="text-signal">
                <Icon name={reason.icon} size={32} drawn={animated ? reasonsInView : undefined} />
              </span>
              <p className="font-mono text-[12px] tracking-[0.2em] text-muted tabular-nums">
                <CountNumber value={index + 1} run={reasonsInView} delay={index * 120} />
              </p>
            </div>
            <h3 className="mt-6 font-display text-2xl tracking-tight text-text uppercase">{reason.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-text">{reason.text}</p>
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-12 max-w-[1680px] px-5 md:px-10">
        <AnareusLink
          href={cs.links.catalog}
          campaign={cs.gear.campaign}
          className={`${ctaClass} w-full py-6 text-[13px]`}
        >
          {cs.cta.main} →
        </AnareusLink>
      </div>
    </section>
  );
}
