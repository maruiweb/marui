"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { playSfx, unlockSfx } from "@/lib/sfx";
import { useReducedMotion } from "@/lib/useReducedMotion";
import "lenis/dist/lenis.css";

type SmoothScroll = {
  stop: () => void;
  start: () => void;
  destroy: () => void;
  scrollTo: (target: HTMLElement | string | number, options?: { offset?: number }) => void;
};

type SoundValue = {
  enabled: boolean;
  toggle: () => void;
};

const SoundContext = createContext<SoundValue>({
  enabled: false,
  toggle: () => {},
});

const ScrollContext = createContext<SmoothScroll | null>(null);

export function useSound() {
  return useContext(SoundContext);
}

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SiteShell({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [scroll, setScroll] = useState<SmoothScroll | null>(null);

  useEffect(() => {
    try {
      setEnabled(window.localStorage.getItem("tm-cz-sound") === "1");
    } catch {
      setEnabled(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const unlock = () => unlockSfx();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [enabled]);

  useEffect(() => {
    if (reduced !== false) return;

    let created: SmoothScroll | null = null;
    let removeTick: (() => void) | null = null;
    let cancelled = false;

    (async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const instance = new Lenis({
        autoRaf: false,
        duration: 1.05,
        smoothWheel: true,
        anchors: { offset: -96 },
      });
      instance.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => {
        instance.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      created = instance;
      removeTick = () => {
        gsap.ticker.remove(tick);
      };

      if (cancelled) {
        removeTick();
        instance.destroy();
        return;
      }

      setScroll(instance);
    })();

    return () => {
      cancelled = true;
      removeTick?.();
      created?.destroy();
      setScroll(null);
    };
  }, [reduced]);

  const toggle = () => {
    if (!enabled) {
      unlockSfx();
      window.setTimeout(() => playSfx("rack"), 60);
    }
    setEnabled((value) => {
      const next = !value;
      try {
        window.localStorage.setItem("tm-cz-sound", next ? "1" : "0");
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  return (
    <SoundContext.Provider value={{ enabled, toggle }}>
      <ScrollContext.Provider value={scroll}>{children}</ScrollContext.Provider>
    </SoundContext.Provider>
  );
}
