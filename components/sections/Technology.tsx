"use client";

import { useEffect, useRef } from "react";
import { AnareusLink } from "@/components/AnareusLink";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { TechIllustration, type TechId, type TechIllustrationHandle } from "@/components/sections/TechIllustration";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Card = (typeof cs.technology.cards)[number];

function TechCard({ card, animated }: { card: Card; animated: boolean }) {
  const item = useRef<HTMLLIElement>(null);
  const art = useRef<TechIllustrationHandle>(null);

  useEffect(() => {
    if (!animated || !item.current) return;
    const node = item.current;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => art.current?.play(), 450);
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [animated]);

  return (
    <li
      ref={item}
      onMouseEnter={animated ? () => art.current?.play() : undefined}
      className="group flex h-full flex-col border border-line bg-panel p-6 transition-colors duration-300 hover:border-muted"
    >
      <div className="flex h-[96px] items-center">
        <TechIllustration ref={art} id={card.id as TechId} animated={animated} />
      </div>
      <h3 className="mt-6 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] leading-none tracking-tight text-text uppercase">
        {card.name}
      </h3>
      <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-muted uppercase">{card.full}</p>
      <p className="mt-4 text-sm leading-relaxed text-text">{card.text}</p>
    </li>
  );
}

export function Technology() {
  const reduced = useReducedMotion();
  const animated = reduced === false;

  return (
    <section id={cs.technology.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading
        index={cs.technology.index}
        code={cs.technology.code}
        title={cs.technology.title}
        lead={cs.technology.lead}
      />
      <ul className="mx-auto mt-14 grid max-w-[1680px] gap-4 px-5 sm:grid-cols-2 md:px-10 xl:grid-cols-4">
        {cs.technology.cards.map((card) => (
          <TechCard key={card.id} card={card} animated={animated} />
        ))}
      </ul>
      <div className="mx-auto mt-10 max-w-[1680px] px-5 md:px-10">
        <AnareusLink href={cs.links.guns} campaign={cs.technology.campaign} className={ctaClass}>
          {cs.technology.cta}
        </AnareusLink>
      </div>
    </section>
  );
}
