"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { AnareusLink } from "@/components/AnareusLink";
import { ScrollSequence } from "@/components/ScrollSequence";
import { Grain } from "@/components/hud/Grain";
import { HudFrame } from "@/components/hud/HudFrame";
import { cs } from "@/lib/content";
import { ctaClass } from "@/lib/cta";
import { useReducedMotion } from "@/lib/useReducedMotion";

const FPS = 24;
const phases = cs.vycvik.phases;

function baseSeconds() {
  const [, time = "00:00:00"] = cs.vycvik.timestamp.split("T");
  const [h = 0, m = 0, s = 0] = time.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

const BASE = baseSeconds();
const DATE = cs.vycvik.timestamp.split("T")[0];

function stamp(frame: number) {
  const total = BASE + Math.floor((frame - 1) / FPS);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${DATE} ${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

function CameraOverlay({ frame, live }: { frame: number; live: boolean }) {
  return (
    <>
      {live ? null : <div aria-hidden className="cam-cool pointer-events-none absolute inset-0" />}
      <Grain opacity={0.055} live={live} fps={24} />
      <div aria-hidden className="cam-scanlines pointer-events-none absolute inset-0" />
      <div aria-hidden className="cam-vignette pointer-events-none absolute inset-0" />

      <div aria-hidden className="pointer-events-none absolute inset-x-[5%] top-[18%] bottom-[7%] md:top-[16%]">
        <span className="absolute top-0 left-0 size-6 border-t border-l border-text/60" />
        <span className="absolute top-0 right-0 size-6 border-t border-r border-text/60" />
        <span className="absolute bottom-0 left-0 size-6 border-b border-l border-text/60" />
        <span className="absolute right-0 bottom-0 size-6 border-r border-b border-text/60" />
      </div>

      <div className="pointer-events-none absolute top-[18%] left-[5%] z-10 mt-4 ml-4 font-mono text-[11px] tracking-[0.18em] text-text uppercase md:top-[16%] md:text-[12px]">
        <p className="flex items-center gap-2">
          <span aria-hidden className="rec-dot inline-block size-2.5 rounded-full bg-[#ff2a2a]" />
          <span>{cs.vycvik.rec}</span>
        </p>
        <p className="mt-1.5 text-text/80">{cs.vycvik.camera}</p>
      </div>
      <div className="pointer-events-none absolute top-[18%] right-[5%] z-10 mt-4 mr-4 text-right font-mono text-[11px] tracking-[0.14em] text-text uppercase tabular-nums md:top-[16%] md:text-[12px]">
        <p>{stamp(frame)}</p>
        <p className="mt-1.5 hidden text-text/80 sm:block">{cs.vycvik.exposure}</p>
      </div>
    </>
  );
}

const specs = cs.vycvik.specs;
const SPEC_RAMP = 36;
const number = new Intl.NumberFormat("cs-CZ");

function Specs({ frame }: { frame: number }) {
  const t = Math.min(1, Math.max(0, (frame - specs.from) / SPEC_RAMP));
  const eased = 1 - (1 - t) ** 3;
  return (
    <div
      className="absolute right-[calc(5%+1rem)] bottom-[calc(7%+1rem)] z-10 hidden w-[260px] transition-opacity duration-300 lg:block"
      style={{ opacity: t > 0 ? 1 : 0 }}
      aria-hidden={t === 0}
    >
      <HudFrame className="bg-[rgba(11,12,13,0.8)] p-4">
        <p className="font-mono text-[10px] tracking-[0.2em] text-signal uppercase">{specs.code}</p>
        <dl className="mt-3 grid gap-1.5 font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums">
          {specs.rows.map((row, index) => {
            const visible = eased * specs.rows.length > index;
            return (
              <div key={row.label} className="flex justify-between gap-4 border-b border-line/70 pb-1.5 last:border-0 last:pb-0">
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-text normal-case">
                  {"value" in row && row.value !== undefined
                    ? `${number.format(Math.round(row.value * eased))} ${row.unit}`
                    : visible
                      ? row.text
                      : "—"}
                </dd>
              </div>
            );
          })}
        </dl>
      </HudFrame>
    </div>
  );
}

function Caption({ phase }: { phase: (typeof phases)[number] }) {
  return (
    <div className="absolute bottom-[calc(7%+1rem)] left-[calc(5%+1rem)] z-10 w-[min(380px,calc(90%-2rem))]">
      <HudFrame className="bg-[rgba(11,12,13,0.8)] p-4">
        <p className="font-mono text-[11px] tracking-[0.2em] text-signal uppercase">{phase.code}</p>
        <p className="mt-2 text-sm leading-relaxed text-text">{phase.text}</p>
        {"cta" in phase && phase.cta ? (
          <div className="mt-4">
            <AnareusLink href={cs.links.catalog} campaign={cs.vycvik.campaign} className={ctaClass}>
              {cs.cta.buy}
            </AnareusLink>
          </div>
        ) : null}
      </HudFrame>
    </div>
  );
}

export function Training() {
  const reduced = useReducedMotion();
  if (reduced) return <StaticTraining />;
  return <ScrollTraining />;
}

function ScrollTraining() {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const [frame, setFrame] = useState(1);
  const onFrame = useCallback((next: number) => {
    setFrame((current) => (current === next ? current : next));
  }, []);
  const phase = phases.find((item) => frame >= item.from && frame <= item.to) ?? phases[0];

  return (
    <section id={cs.vycvik.id} ref={setSection} className="relative h-[600vh] bg-bg">
      <h2 className="sr-only">{cs.vycvik.title}</h2>
      <div className="sticky top-0 h-svh overflow-hidden bg-bg">
        <ScrollSequence
          section={section}
          onFrame={onFrame}
          sequenceId="m870-hala"
          preload="near"
          fit="cover"
          effect="camera"
          glitchAt={cs.vycvik.cuts}
          className="cam-footage"
        />
        <CameraOverlay frame={frame} live />
        {phase ? <Caption phase={phase} /> : null}
        <Specs frame={frame} />
      </div>
    </section>
  );
}

function StaticTraining() {
  const phase = phases[phases.length - 1];
  return (
    <section id={cs.vycvik.id} className="relative scroll-mt-28 border-t border-line">
      <h2 className="sr-only">{cs.vycvik.title}</h2>
      <div className="relative h-svh overflow-hidden">
        <Image
          src={cs.vycvik.poster}
          alt={cs.vycvik.imageAlt}
          fill
          sizes="100vw"
          quality={80}
          className="cam-footage object-cover"
        />
        <CameraOverlay frame={cs.vycvik.frames} live={false} />
        {phase ? <Caption phase={phase} /> : null}
        <Specs frame={cs.vycvik.frames} />
      </div>
    </section>
  );
}
