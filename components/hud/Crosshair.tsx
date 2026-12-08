"use client";

import { useEffect, useRef, useState } from "react";

export function Crosshair() {
  const node = useRef<HTMLDivElement>(null);
  const locked = useRef(false);
  const [on, setOn] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => {
      const active = fine.matches;
      setOn(active);
      document.documentElement.classList.toggle("has-crosshair", active);
    };
    apply();
    fine.addEventListener("change", apply);

    const move = (event: PointerEvent) => {
      const cursor = node.current;
      if (!cursor) return;
      cursor.style.opacity = "1";
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      const target = event.target;
      const next =
        target instanceof Element && Boolean(target.closest("a, button, [data-cursor='lock']"));
      if (next !== locked.current) {
        locked.current = next;
        setIsLocked(next);
      }
    };

    const hide = () => {
      if (node.current) node.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      fine.removeEventListener("change", apply);
      document.documentElement.classList.remove("has-crosshair");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  if (!on) return null;

  return (
    <div ref={node} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[70] opacity-0">
      <div className={isLocked ? "reticle is-locked" : "reticle"}>
        <span className="reticle-arm up" />
        <span className="reticle-arm down" />
        <span className="reticle-arm left" />
        <span className="reticle-arm right" />
      </div>
    </div>
  );
}
