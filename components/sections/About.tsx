"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Icon } from "@/components/Icon";
import { useSmoothScroll } from "@/components/SiteShell";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { cs } from "@/lib/content";
import { useReducedMotion } from "@/lib/useReducedMotion";

const milestones = cs.about.milestones;
const COUNT = milestones.length;

export function About() {
  const reduced = useReducedMotion();
  if (reduced) return <AboutStatic />;
  return <AboutTimeline />;
}

const QUERIES = ["(min-width: 768px)", "(min-width: 1024px)"];

function subscribeWidth(callback: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", callback));
  return () => lists.forEach((list) => list.removeEventListener("change", callback));
}

function visibleSnapshot() {
  const [md, lg] = QUERIES.map((query) => window.matchMedia(query).matches);
  return lg ? 3 : md ? 2 : 1;
}

function useVisibleCount() {
  return useSyncExternalStore(subscribeWidth, visibleSnapshot, () => 1);
}

function CountYear({ year, from, run }: { year: string; from: string | undefined; run: boolean }) {
  const target = Number(year);
  const start = Number(from);
  const numeric = Number.isFinite(target) && Number.isFinite(start);
  const animate = run && numeric;
  const [value, setValue] = useState(animate ? String(from) : year);

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / 700);
      const eased = 1 - (1 - t) ** 3;
      setValue(String(Math.round(start + (target - start) * eased)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, start, target]);

  return (
    <span aria-hidden className="tabular-nums">
      {animate ? value : year}
    </span>
  );
}

function AboutTimeline() {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const visible = useVisibleCount();
  const scroll = useSmoothScroll();
  const drag = useRef<{ x: number; id: number } | null>(null);

  useEffect(() => {
    if (!section) return;
    let trigger: { kill: () => void } | null = null;
    let disposed = false;
    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setProgress(Math.round(self.progress * 300) / 300),
      });
    })();
    return () => {
      disposed = true;
      trigger?.kill();
    };
  }, [section]);

  const active = Math.min(COUNT - 1, Math.round(progress * (COUNT - 1)));
  const step = Math.min(active, Math.max(0, COUNT - visible));

  const go = useCallback(
    (index: number) => {
      if (!section) return;
      const next = Math.min(COUNT - 1, Math.max(0, index));
      const top = section.getBoundingClientRect().top + window.scrollY;
      const travel = section.offsetHeight - window.innerHeight;
      const target = Math.round(top + (next / (COUNT - 1)) * travel) + 1;
      if (scroll) scroll.scrollTo(target);
      else window.scrollTo({ top: target });
    },
    [scroll, section],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: COUNT - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    go(keys[event.key]);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, id: event.pointerId };
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < 40) return;
    go(active + (dx < 0 ? 1 : -1));
  };

  const current = milestones[active];

  return (
    <section
      id={cs.about.id}
      ref={setSection}
      className="relative border-t border-line"
      style={{ height: `calc(100svh + ${(COUNT - 1) * 55}vh)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-10 overflow-hidden py-20 md:gap-14">
        <SectionHeading index={cs.about.index} code={cs.about.code} title={cs.about.title} lead={cs.about.lead} />

        <div className="mx-auto w-full max-w-[1680px] px-5 md:px-10">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">{cs.about.timelineLabel}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(active - 1)}
                disabled={active === 0}
                className="inline-flex size-11 items-center justify-center border border-line text-text transition-colors hover:border-signal hover:text-signal disabled:opacity-30"
                aria-label="Předchozí milník"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                disabled={active === COUNT - 1}
                className="inline-flex size-11 items-center justify-center border border-line text-text transition-colors hover:border-signal hover:text-signal disabled:opacity-30"
                aria-label="Další milník"
              >
                →
              </button>
            </div>
          </div>

          <div className="relative mt-6 h-6" aria-hidden>
            <svg
              className="absolute inset-x-0 top-1/2 h-0.5 w-full -translate-y-1/2"
              preserveAspectRatio="none"
              viewBox="0 0 100 2"
            >
              <line x1="0" y1="1" x2="100" y2="1" stroke="var(--line)" strokeWidth="1" />
              <line
                x1="0"
                y1="1"
                x2="100"
                y2="1"
                stroke="var(--signal)"
                strokeWidth="2"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - progress}
              />
            </svg>
            {milestones.map((item, index) => (
              <span
                key={item.year}
                className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 ${
                  index <= active ? "border-signal bg-signal" : "border-line bg-bg"
                }`}
                style={{ left: `${(index / (COUNT - 1)) * 100}%` }}
              />
            ))}
          </div>

          <div
            role="region"
            aria-roledescription="časová osa"
            aria-label={cs.about.timelineLabel}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              drag.current = null;
            }}
            className="mt-8 touch-pan-y overflow-hidden select-none"
          >
            <ol
              className="flex transition-transform duration-[600ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{
                width: `${(COUNT / visible) * 100}%`,
                transform: `translate3d(${-(step * 100) / COUNT}%,0,0)`,
              }}
            >
              {milestones.map((item, index) => {
                const on = index === active;
                return (
                  <li
                    key={item.year}
                    className="pr-6 transition-opacity duration-500 md:pr-10"
                    style={{ width: `${100 / COUNT}%`, opacity: on ? 1 : 0.55 }}
                    aria-current={on ? "step" : undefined}
                  >
                    <div
                      className={`flex size-16 items-center justify-center rounded-full border transition-colors duration-500 ${
                        on ? "border-signal text-signal" : "border-line text-text"
                      }`}
                    >
                      <Icon name={item.icon} size={30} drawn={index <= active} />
                    </div>
                    <p className="mt-6 font-display text-[clamp(2.6rem,5vw,4rem)] leading-none tracking-tight text-text uppercase">
                      <CountYear
                        key={on ? "on" : "off"}
                        year={item.year}
                        from={milestones[index - 1]?.year}
                        run={on}
                      />
                      <span className="sr-only">{item.year}</span>
                    </p>
                    <h3 className="mt-3 font-mono text-[12px] tracking-[0.2em] text-signal uppercase">{item.title}</h3>
                    <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-text">{item.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="sr-only" aria-live="polite">
            {current ? `${current.year}: ${current.title}. ${current.text}` : ""}
          </p>
        </div>
      </div>
    </section>
  );
}

function AboutStatic() {
  return (
    <section id={cs.about.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading index={cs.about.index} code={cs.about.code} title={cs.about.title} lead={cs.about.lead} />
      <ol className="mx-auto mt-14 grid max-w-[1680px] gap-10 px-5 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
        {milestones.map((item) => (
          <li key={item.year} className="border-t border-line pt-6">
            <div className="flex size-16 items-center justify-center rounded-full border border-line text-text">
              <Icon name={item.icon} size={30} />
            </div>
            <p className="mt-5 font-display text-5xl leading-none tracking-tight text-text uppercase">{item.year}</p>
            <h3 className="mt-3 font-mono text-[12px] tracking-[0.2em] text-signal uppercase">{item.title}</h3>
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-text">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
