"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { DistributorBadge } from "@/components/DistributorBadge";
import { useSound } from "@/components/SiteShell";
import { ScrollSequence } from "@/components/ScrollSequence";
import { Grain } from "@/components/hud/Grain";
import { Grid } from "@/components/hud/Grid";
import { HudFrame } from "@/components/hud/HudFrame";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { HERO_PHASES, INTRO_FRAMES, heroPhaseAt, heroTextVisibility, outroBlend } from "@/lib/sequence";
import { playSfx, type Sfx } from "@/lib/sfx";
import { useReducedMotion } from "@/lib/useReducedMotion";

const BOOT_KEY = "tm-cz-hero-boot";

let firstVisit: boolean | undefined;

function readFirstVisit() {
  if (firstVisit === undefined) {
    try {
      firstVisit = window.sessionStorage.getItem(BOOT_KEY) !== "1";
    } catch {
      firstVisit = false;
    }
  }
  return firstVisit;
}

const noopSubscribe = () => () => {};

const SOUND_CUES: { frame: number; sfx: Sfx }[] = [
  { frame: 138, sfx: "rack" },
  { frame: 170, sfx: "shot" },
];

function useSoundCues(frame: number) {
  const { enabled } = useSound();
  const previous = useRef(frame);
  useEffect(() => {
    const from = previous.current;
    previous.current = frame;
    if (!enabled || frame <= from || frame - from > 24) return;
    const cue = SOUND_CUES.find((item) => from < item.frame && frame >= item.frame);
    if (cue) playSfx(cue.sfx);
  }, [frame, enabled]);
}

export function Hero() {
  const reduced = useReducedMotion();
  if (reduced) return <StaticHero />;
  return <ScrollHero ready={reduced === false} />;
}

function HeroCopy({ style }: { style?: React.CSSProperties }) {
  return (
    <div className="absolute inset-x-0 bottom-[12%] z-10 px-5 text-center md:bottom-[14%]" style={style}>
      <h1 className="mx-auto max-w-[96vw] font-display text-[clamp(3.2rem,13vw,13rem)] leading-[0.84] tracking-tight text-text uppercase">
        {cs.brand.wordmark}
      </h1>
      <p className="mt-4 font-display text-[clamp(1.1rem,2.6vw,2.1rem)] leading-tight tracking-tight text-text uppercase">
        {cs.brand.claim}
      </p>
      <div className="mt-5 flex justify-center">
        <DistributorBadge />
      </div>
      <div className="mt-7 flex justify-center">
        <a href={`#${cs.news.id}`} className={ctaClass}>
          {cs.cta.browse}
        </a>
      </div>
    </div>
  );
}

function ScrollHero({ ready }: { ready: boolean }) {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const intro = useSyncExternalStore(noopSubscribe, readFirstVisit, () => null);
  const [frame, setFrame] = useState<number | null>(null);
  const [boot, setBoot] = useState(0);
  const [bootHidden, setBootHidden] = useState(false);
  const bootDone = useRef(false);

  const onFrame = useCallback((next: number) => {
    setFrame((current) => (current === next ? current : next));
  }, []);

  const onBootProgress = useCallback((ratio: number) => {
    setBoot(ratio);
    if (ratio < 1 || bootDone.current) return;
    bootDone.current = true;
    try {
      window.sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      /* ignore */
    }
    window.setTimeout(() => setBootHidden(true), 320);
  }, []);

  const current = ready ? (frame ?? (intro ? 1 : INTRO_FRAMES)) : INTRO_FRAMES;
  const showBoot = intro === true && !bootHidden;
  const phase = heroPhaseAt(current);
  useSoundCues(current);
  const text = heroTextVisibility(current);
  const outro = outroBlend(current);
  const percent = Math.round(boot * 100);

  return (
    <section id={cs.hero.id} ref={setSection} className="relative h-[300vh]">
      <div className="hero-stage sticky top-0 h-svh overflow-hidden">
        <Grid />
        {ready && intro !== null ? (
          <ScrollSequence
            section={section}
            onFrame={onFrame}
            onBootProgress={onBootProgress}
            bootFrames={INTRO_FRAMES}
            startFrame={INTRO_FRAMES}
            playIntro={intro}
          />
        ) : null}
        <Grain opacity={0.07} blend="overlay" fps={18} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-bg/85 via-bg/40 to-transparent"
          style={{ opacity: text }}
        />

        <p className="pointer-events-none absolute top-28 left-4 z-10 font-mono text-[11px] tracking-[0.22em] text-muted uppercase md:top-24 md:left-8">
          Frame {String(current).padStart(3, "0")} / 240
        </p>

        <ol className="pointer-events-none absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 flex-col items-end gap-3 md:right-6 md:flex">
          <span aria-hidden className="absolute top-1 right-[0.3rem] bottom-1 w-px bg-line" />
          {HERO_PHASES.map((item) => {
            const active = item.id === phase?.id;
            return (
              <li key={item.id} className="relative flex items-center gap-2">
                <span className={`font-mono text-[10px] tracking-[0.18em] ${active ? "text-signal" : "text-muted"}`}>
                  {item.index}
                </span>
                <span className={`size-1.5 rounded-full ${active ? "bg-signal" : "bg-line"}`} />
              </li>
            );
          })}
        </ol>

        <HeroCopy
          style={{
            opacity: text,
            transform: `translateY(${(1 - text) * 24}px)`,
            pointerEvents: text > 0.5 ? "auto" : "none",
            visibility: text <= 0 ? "hidden" : "visible",
          }}
        />

        {phase ? (
          <div className="absolute bottom-8 left-4 z-10 w-[min(340px,calc(100%-4.5rem))] md:bottom-12 md:left-8">
            <HudFrame className="bg-[rgba(11,12,13,0.78)] p-4">
              <p className="font-mono text-[11px] tracking-[0.2em] text-signal uppercase">
                {phase.index} · {phase.code}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text">{cs.hero.hud[phase.id]}</p>
              {phase.id === "spread" ? (
                <p className="mt-3 font-mono text-4xl leading-none tracking-tight text-text">
                  {cs.hero.hud.shots}
                  <span className="mx-1 text-xl text-muted">/</span>
                  <span className="text-xl text-muted">{cs.hero.hud.perShot}</span>
                  <span className="ml-3 align-middle text-[10px] tracking-[0.18em] text-muted">{cs.hero.hud.shotUnit}</span>
                </p>
              ) : null}
            </HudFrame>
          </div>
        ) : null}

        <a
          href={`#${cs.news.id}`}
          className="absolute inset-x-0 bottom-[16%] z-10 mx-auto w-fit px-5 font-display text-[clamp(2rem,9vw,3rem)] leading-none tracking-tight text-text uppercase hover:text-signal landscape:inset-x-auto landscape:top-1/2 landscape:right-[8%] landscape:bottom-auto landscape:mx-0 landscape:-translate-y-1/2 landscape:text-[clamp(2rem,4.4vw,4.75rem)]"
          style={{
            opacity: Math.max(0, (outro - 0.45) / 0.55),
            visibility: outro < 0.45 ? "hidden" : "visible",
          }}
        >
          {cs.hero.outro} <span className="text-signal">→</span>
        </a>
      </div>

      {showBoot ? (
        <div
          className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-bg transition-opacity duration-300 ${
            boot >= 1 ? "opacity-0" : "opacity-100"
          }`}
        >
          <p className="font-mono text-[12px] tracking-[0.28em] text-muted uppercase">{cs.boot.label}</p>
          <p className="mt-4 font-mono text-5xl tracking-tight text-text tabular-nums">{percent}</p>
        </div>
      ) : null}
    </section>
  );
}

function StaticHero() {
  return (
    <section id={cs.hero.id} className="hero-stage relative h-svh min-h-[560px] overflow-hidden">
      <Grid />
      <Image
        src="/sequences/m870-hero/desktop-2x/frame_0048.webp"
        alt={cs.hero.imageAlt}
        fill
        priority
        sizes="100vw"
        quality={80}
        className="object-cover"
      />
      <Grain opacity={0.07} blend="overlay" live={false} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-bg/90 via-bg/40 to-transparent" />
      <HeroCopy />
    </section>
  );
}
