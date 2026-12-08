"use client";

import { useEffect, useRef, useState } from "react";
import map from "@/content/map.json";
import { cs } from "@/lib/content";
import { useReducedMotion } from "@/lib/useReducedMotion";

const RINGS = [250, 500, 1000];
const MISSION_MS = 3400;
const wide = map.wide;
const brief = cs.store.map.brief;
const BRIEF_OFFSETS = brief.map((_, index) =>
  brief.slice(0, index).reduce((sum, line) => sum + line.label.length + line.value.length, 0),
);
const BRIEF_CHARS = brief.reduce((sum, line) => sum + line.label.length + line.value.length, 0);

type Point = { x: number; y: number };
type Layout = {
  store: Point;
  bus: Point;
  scale: number;
  wideStore: Point;
  wideKacerov: Point;
  wideBus: Point;
};
type Stage = "idle" | "mission" | "detail";

function project(width: number, height: number, w: number, h: number, [x, y]: number[]) {
  const scale = Math.max(width / w, height / h);
  return { x: width / 2 + (x - w / 2) * scale, y: height / 2 + (y - h / 2) * scale };
}

export function TacticalMap() {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage>("idle");
  const [run, setRun] = useState(0);
  const [running, setRunning] = useState(false);
  const [typed, setTyped] = useState(BRIEF_CHARS);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const place = () => {
      const { width, height } = node.getBoundingClientRect();
      const detail = (p: number[]) => project(width, height, map.width, map.height, p);
      const far = (p: number[]) => project(width, height, wide.width, wide.height, p);
      setLayout({
        store: detail(map.store),
        bus: detail(map.bus),
        scale: Math.max(width / map.width, height / map.height),
        wideStore: far(wide.store),
        wideKacerov: far(wide.kacerov),
        wideBus: far(wide.jalodvorska),
      });
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(node);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const node = box.current;
    if (!node || reduced === null) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setRunning(visible);
        if (!visible) return;
        setStage((current) => {
          if (current !== "idle") return current;
          if (reduced) return "detail";
          setTyped(0);
          return "mission";
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (stage !== "mission") return;
    let chars = 0;
    const typer = window.setInterval(() => {
      chars += 2;
      setTyped(Math.min(BRIEF_CHARS, chars));
      if (chars >= BRIEF_CHARS) window.clearInterval(typer);
    }, 22);
    const done = window.setTimeout(() => setStage("detail"), MISSION_MS);
    return () => {
      window.clearInterval(typer);
      window.clearTimeout(done);
    };
  }, [stage, run]);

  const replay = () => {
    setTyped(0);
    setRun((value) => value + 1);
    setStage("mission");
  };

  const [sx, sy] = map.store;
  const [bx, by] = map.bus;
  const approach = `M${bx} ${by}L${bx + 40} ${by + 70}L${sx - 30} ${sy - 18}L${sx} ${sy}`;
  const zoom = wide.zoom;

  const lines = brief.map((line, index) => {
    const left = typed - BRIEF_OFFSETS[index];
    return {
      key: line.label,
      label: line.label.slice(0, Math.max(0, left)),
      value: line.value.slice(0, Math.max(0, left - line.label.length)),
    };
  });

  return (
    <div
      ref={box}
      className={`tac-map relative aspect-square overflow-hidden border border-line bg-bg sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[560px] ${
        stage === "mission" ? "is-mission" : ""
      } ${stage === "detail" ? "is-live" : ""} ${running ? "is-running" : ""}`}
    >
      <div
        key={`detail-${run}`}
        role="img"
        aria-label={cs.store.map.label}
        className="tac-detail absolute inset-0"
        style={
          layout
            ? ({
                transformOrigin: `${layout.store.x}px ${layout.store.y}px`,
                "--tac-zoom-from": 1 / zoom,
              } as React.CSSProperties)
            : undefined
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/map/anareus-base.svg"
          alt=""
          loading="lazy"
          decoding="async"
          className="tac-base absolute inset-0 h-full w-full object-cover"
        />
        <svg
          viewBox={`0 0 ${map.width} ${map.height}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden
        >
          <path className="tac-fade" d={map.residential} stroke="#3a3f44" strokeWidth="2.4" strokeLinecap="round" />
          <path className="tac-fade" d={map.tram} stroke="#81613c" strokeWidth="2" strokeDasharray="6 5" />
          {map.major.map((d, index) => (
            <path
              key={index}
              className="tac-draw"
              d={d}
              pathLength={1}
              stroke="#8a8f94"
              strokeWidth="3.6"
              strokeLinecap="round"
              style={{ animationDelay: `${300 + (index % 16) * 70}ms` }}
            />
          ))}
          <g className="tac-rings">
            {RINGS.map((meters) => (
              <circle
                key={meters}
                cx={sx}
                cy={sy}
                r={meters / map.metersPerUnit}
                stroke="#feed01"
                strokeOpacity={0.28}
                strokeWidth="1.2"
                strokeDasharray="4 8"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
          <path
            className="tac-route"
            d={approach}
            stroke="#feed01"
            strokeWidth="2"
            strokeDasharray="10 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div
          aria-hidden
          className="tac-radar pointer-events-none absolute"
          style={layout ? { left: layout.store.x, top: layout.store.y } : undefined}
        >
          <div className="tac-sweep" />
        </div>

        {layout ? (
          <>
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {RINGS.map((meters) => {
                const r = (meters / map.metersPerUnit) * layout.scale;
                return (
                  <span
                    key={meters}
                    className="tac-ring-label absolute hidden font-mono text-[9px] tracking-[0.18em] text-signal/70 sm:block"
                    style={{ left: layout.store.x + r * 0.707 + 4, top: layout.store.y - r * 0.707 - 12 }}
                  >
                    {meters >= 1000 ? `${meters / 1000} KM` : `${meters} M`}
                  </span>
                );
              })}
            </div>

            <div className="tac-bus pointer-events-none absolute" style={{ left: layout.bus.x, top: layout.bus.y }}>
              <span className="absolute -top-1.5 -left-1.5 size-3 border border-signal bg-bg" />
              <span
                className={`absolute -top-[7px] ${layout.bus.x < 180 ? "left-3" : "right-3"} font-mono text-[9px] tracking-[0.16em] whitespace-nowrap text-text md:text-[10px]`}
              >
                {cs.store.map.bus}
              </span>
            </div>

            <div className="tac-target pointer-events-none absolute" style={{ left: layout.store.x, top: layout.store.y }}>
              <span className="tac-pulse absolute -top-6 -left-6 size-12 rounded-full border border-signal" />
              <span className="absolute -top-4 -left-4 size-8 border border-signal" />
              <span className="absolute -top-[22px] left-0 h-3 w-px bg-signal" />
              <span className="absolute top-[10px] left-0 h-3 w-px bg-signal" />
              <span className="absolute top-0 -left-[22px] h-px w-3 bg-signal" />
              <span className="absolute top-0 left-[10px] h-px w-3 bg-signal" />
              <span className="absolute -top-[3px] -left-[3px] size-1.5 bg-signal" />
              <div className="tac-tag absolute top-8 left-0 -translate-x-1/2 border-l border-signal bg-bg/85 py-1.5 pr-3 pl-2.5 sm:top-6 sm:left-6 sm:translate-x-0">
                <p className="font-mono text-[10px] tracking-[0.18em] whitespace-nowrap text-signal uppercase md:text-[11px]">
                  {cs.store.map.store}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] whitespace-nowrap text-text">{cs.store.address}</p>
              </div>
            </div>
          </>
        ) : null}
      </div>

      {reduced === false ? (
        <div
          key={`wide-${run}`}
          aria-hidden
          className="tac-wide pointer-events-none absolute inset-0"
          style={
            layout
              ? ({
                  transformOrigin: `${layout.wideStore.x}px ${layout.wideStore.y}px`,
                  "--tac-zoom-to": zoom,
                } as React.CSSProperties)
              : undefined
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/map/anareus-wide.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <svg
            viewBox={`0 0 ${wide.width} ${wide.height}`}
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              className="tac-wide-route"
              d={wide.route}
              pathLength={1}
              stroke="#feed01"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {layout ? (
            <>
              <div className="tac-wide-mark absolute" style={{ left: layout.wideKacerov.x, top: layout.wideKacerov.y }}>
                <span className="absolute -top-2 -left-2 size-4 rounded-full border-2 border-signal bg-bg" />
                <span className="absolute -top-[7px] left-4 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap text-text">
                  {cs.store.map.metro}
                </span>
              </div>
              <div
                className="tac-wide-mark tac-wide-mark-late absolute"
                style={{ left: layout.wideBus.x, top: layout.wideBus.y }}
              >
                <span className="absolute -top-1.5 -left-1.5 size-3 border border-signal bg-bg" />
              </div>
              <div
                className="tac-wide-mark tac-wide-mark-late absolute"
                style={{ left: layout.wideStore.x, top: layout.wideStore.y }}
              >
                <span className="absolute -top-3 -left-3 size-6 border border-signal" />
                <span className="absolute -top-[3px] -left-[3px] size-1.5 bg-signal" />
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      <div aria-hidden className="tac-scan pointer-events-none absolute inset-0" />
      <div aria-hidden className="cam-vignette pointer-events-none absolute inset-0 opacity-70" />

      <div className="pointer-events-none absolute inset-3 md:inset-4">
        <span className="absolute top-0 left-0 size-4 border-t border-l border-text/60" />
        <span className="absolute top-0 right-0 size-4 border-t border-r border-text/60" />
        <span className="absolute bottom-0 left-0 size-4 border-b border-l border-text/60" />
        <span className="absolute right-0 bottom-0 size-4 border-r border-b border-text/60" />
      </div>
      <p className="pointer-events-none absolute top-5 left-6 font-mono text-[10px] tracking-[0.2em] text-text uppercase md:top-7 md:left-8">
        <span className="tac-blink mr-2 inline-block size-1.5 rounded-full bg-signal align-middle" />
        {cs.store.map.grid}
      </p>
      <p className="pointer-events-none absolute top-5 right-6 hidden font-mono text-[10px] tracking-[0.16em] text-muted sm:block md:top-7 md:right-8">
        {cs.store.gps}
      </p>

      <div className="pointer-events-none absolute bottom-10 left-6 hidden max-w-[360px] border-l border-signal bg-bg/85 px-3 py-2.5 font-mono text-[10px] leading-[1.7] tracking-[0.12em] uppercase sm:block md:bottom-12 md:left-8">
        {lines.map((line) => (
          <p key={line.key} className="whitespace-nowrap">
            <span className="inline-block w-16 text-signal">{line.label}</span>
            <span className="text-text">{line.value}</span>
          </p>
        ))}
      </div>

      {reduced === false && stage === "detail" ? (
        <button
          type="button"
          onClick={replay}
          className="absolute right-5 bottom-10 inline-flex min-h-11 items-center gap-2 border border-line bg-bg/85 px-3 font-mono text-[10px] tracking-[0.18em] text-text uppercase hover:border-signal hover:text-signal md:right-7 md:bottom-12"
        >
          ↻ {cs.store.map.replay}
        </button>
      ) : null}

      <p className="absolute right-6 bottom-4 font-mono text-[9px] tracking-[0.08em] text-muted md:right-8 md:bottom-5">
        {cs.store.map.attribution}
      </p>
    </div>
  );
}
