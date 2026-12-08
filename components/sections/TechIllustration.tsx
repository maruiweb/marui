"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type TechId = "gbb" | "aeg" | "ngr" | "air";
export type TechIllustrationHandle = { play: () => void };

const GRAY = "var(--muted)";
const SIGNAL = "var(--signal)";

function gearPath(cx: number, cy: number, inner: number, outer: number, teeth: number) {
  const step = (Math.PI * 2) / teeth;
  const points: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    const at = (angle: number, r: number) =>
      `${(cx + Math.cos(angle) * r).toFixed(2)} ${(cy + Math.sin(angle) * r).toFixed(2)}`;
    points.push(at(a, inner), at(a + step * 0.12, outer), at(a + step * 0.42, outer), at(a + step * 0.54, inner));
  }
  return `M${points.join(" L")} Z`;
}

const GEAR_A = gearPath(34, 34, 12, 16, 10);
const GEAR_B = gearPath(56, 50, 7.5, 11, 7);
const SPRING = Array.from({ length: 13 }, (_, i) => `${14 + i * 3.8},${i % 2 ? 30 : 46}`).join(" ");

function Gbb() {
  return (
    <>
      <g className="slide">
        <rect x="22" y="22" width="72" height="12" rx="1" stroke={SIGNAL} />
        <path d="M76 25v6M80 25v6M84 25v6" stroke={SIGNAL} />
      </g>
      <path d="M24 34H92V40H24Z M28 40H42L38 64H24Z M42 40Q42 50 52 50H56V40 M48 40Q47 45 49 47" stroke={GRAY} />
      {[0, 1, 2].map((i) => (
        <circle key={i} className="puff" cx={64} cy={18} r={3} stroke={SIGNAL} opacity={0} />
      ))}
    </>
  );
}

function Aeg() {
  return (
    <>
      <path className="gear-a" d={GEAR_A} stroke={SIGNAL} />
      <circle cx="34" cy="34" r="3.5" stroke={SIGNAL} />
      <path className="gear-b" d={GEAR_B} stroke={GRAY} />
      <circle cx="56" cy="50" r="2.5" stroke={GRAY} />
      <rect x="76" y="26" width="32" height="16" rx="2" stroke={GRAY} />
      <rect x="108" y="31" width="3" height="6" stroke={GRAY} />
      {[0, 1, 2].map((i) => (
        <rect key={i} className="cell" x={79 + i * 9.6} y={29} width={7.6} height={10} fill={SIGNAL} stroke="none" />
      ))}
    </>
  );
}

function Ngr() {
  return (
    <>
      <g className="rifle" stroke={GRAY}>
        <path d="M14 34H80V40H14Z M80 36H106 M14 34L4 31V45L14 42 M50 40L48 54H56L58 40 M34 40L30 52H36L40 40 M24 30H70" />
      </g>
      <path className="arrow" d="M64 64H22 M29 57L22 64L29 71" stroke={SIGNAL} pathLength={1} strokeDasharray={1} />
    </>
  );
}

function Air() {
  return (
    <>
      <rect x="10" y="26" width="72" height="24" rx="2" stroke={GRAY} />
      <path d="M82 34H112M82 42H112" stroke={GRAY} />
      <polyline className="spring" points={SPRING} stroke={SIGNAL} />
      <rect className="piston" x="60" y="29" width="6" height="18" stroke={SIGNAL} />
      <circle className="bb" cx="88" cy="38" r="3" fill={SIGNAL} stroke="none" />
    </>
  );
}

const SHAPES = { gbb: Gbb, aeg: Aeg, ngr: Ngr, air: Air } as const;

type Gsap = typeof import("gsap").default;
type Timeline = ReturnType<Gsap["timeline"]>;

function build(gsap: Gsap, svg: SVGSVGElement, id: TechId): Timeline {
  const q = gsap.utils.selector(svg);
  const tl = gsap.timeline({ paused: true });

  if (id === "gbb") {
    for (const at of [0, 0.55]) {
      tl.to(q(".slide"), { x: -12, duration: 0.07, ease: "power2.out" }, at)
        .to(q(".slide"), { x: 0, duration: 0.24, ease: "power3.out" }, at + 0.08)
        .fromTo(
          q(".puff"),
          { opacity: 0.9, scale: 0.3, x: 0, y: 0, transformOrigin: "50% 50%" },
          {
            opacity: 0,
            scale: 1.8,
            x: (i: number) => 4 + i * 5,
            y: (i: number) => -3 - i * 4,
            duration: 0.6,
            stagger: 0.05,
            ease: "power1.out",
          },
          at + 0.02,
        );
    }
  }

  if (id === "aeg") {
    tl.to(q(".gear-a"), { rotation: 360, transformOrigin: "50% 50%", duration: 1.8, ease: "power1.inOut" }, 0)
      .to(q(".gear-b"), { rotation: -360 * (10 / 7), transformOrigin: "50% 50%", duration: 1.8, ease: "power1.inOut" }, 0)
      .fromTo(q(".cell"), { opacity: 0.12 }, { opacity: 1, duration: 0.18, stagger: 0.45, ease: "none" }, 0.2);
  }

  if (id === "ngr") {
    for (const at of [0, 0.5, 1]) {
      tl.fromTo(
        q(".arrow"),
        { strokeDashoffset: 1, x: 0 },
        { strokeDashoffset: 0, x: -6, duration: 0.2, ease: "power2.out" },
        at,
      )
        .fromTo(q(".rifle"), { x: 0, y: 0 }, { x: -3, y: 0.8, duration: 0.035, repeat: 5, yoyo: true, ease: "none" }, at)
        .set(q(".rifle"), { x: 0, y: 0 }, at + 0.22);
    }
    tl.to(q(".arrow"), { x: 0, duration: 0.3, ease: "power2.inOut" });
  }

  if (id === "air") {
    tl.to(q(".spring"), { scaleX: 0.45, transformOrigin: "0% 50%", duration: 0.7, ease: "power2.inOut" }, 0)
      .to(q(".piston"), { x: -25.3, duration: 0.7, ease: "power2.inOut" }, 0)
      .to(q(".spring"), { scaleX: 1, duration: 0.08, ease: "power4.out" }, 1)
      .to(q(".piston"), { x: 0, duration: 0.08, ease: "power4.out" }, 1)
      .to(q(".bb"), { x: 46, opacity: 0, duration: 0.4, ease: "power2.out" }, 1.06)
      .set(q(".bb"), { x: 0 })
      .to(q(".bb"), { opacity: 1, duration: 0.25 });
  }

  return tl;
}

export const TechIllustration = forwardRef<TechIllustrationHandle, { id: TechId; animated: boolean }>(
  function TechIllustration({ id, animated }, ref) {
    const svg = useRef<SVGSVGElement>(null);
    const timeline = useRef<Timeline | null>(null);

    useEffect(() => {
      if (!animated || !svg.current) return;
      let disposed = false;
      import("gsap").then(({ default: gsap }) => {
        if (disposed || !svg.current) return;
        timeline.current = build(gsap, svg.current, id);
      });
      return () => {
        disposed = true;
        timeline.current?.progress(1).kill();
        timeline.current = null;
      };
    }, [animated, id]);

    useImperativeHandle(ref, () => ({
      play: () => {
        const tl = timeline.current;
        if (tl && !tl.isActive()) tl.restart();
      },
    }));

    const Shape = SHAPES[id];
    return (
      <svg
        ref={svg}
        viewBox="0 0 120 80"
        className="h-[80px] w-[120px] overflow-visible"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <Shape />
      </svg>
    );
  },
);
