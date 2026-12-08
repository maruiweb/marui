"use client";

import { useRef, type ReactNode } from "react";

const MAX_TILT = 9;

export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const node = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = node.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.classList.add("is-tilting");
      el.style.setProperty("--tilt-x", `${(0.5 - y) * MAX_TILT}deg`);
      el.style.setProperty("--tilt-y", `${(x - 0.5) * MAX_TILT * 1.6}deg`);
      el.style.setProperty("--glare-x", `${x * 100}%`);
      el.style.setProperty("--glare-y", `${y * 100}%`);
    });
  };

  const leave = () => {
    const el = node.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.classList.remove("is-tilting");
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div ref={node} onPointerMove={move} onPointerLeave={leave} className={`tilt-card ${className}`}>
      {children}
    </div>
  );
}
