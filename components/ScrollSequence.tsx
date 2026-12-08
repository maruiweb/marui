"use client";

import { useEffect, useRef } from "react";
import {
  INTRO_DURATION,
  fileIndexForFrame,
  frameUrl,
  heroLayout,
  pickSequence,
  type SequenceId,
  type SequenceSource,
} from "@/lib/sequence";

type ScrollSequenceProps = {
  section: HTMLElement | null;
  onFrame: (frame: number) => void;
  onBootProgress?: (ratio: number) => void;
  sequenceId?: SequenceId;
  preload?: "immediate" | "near";
  fit?: "hero" | "cover";
  bootFrames?: number;
  startFrame?: number;
  playIntro?: boolean;
  effect?: "none" | "camera";
  glitchAt?: readonly number[];
  className?: string;
};

export function ScrollSequence({
  section,
  onFrame,
  onBootProgress,
  sequenceId = "m870-hero",
  preload = "immediate",
  fit = "hero",
  bootFrames = 40,
  startFrame = 1,
  playIntro = false,
  effect = "none",
  glitchAt,
  className = "",
}: ScrollSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(1);
  const onFrameRef = useRef(onFrame);
  const onBootRef = useRef(onBootProgress);
  const glitchRef = useRef(glitchAt);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    onBootRef.current = onBootProgress;
  }, [onBootProgress]);

  useEffect(() => {
    glitchRef.current = glitchAt;
  }, [glitchAt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !section) return;

    const source = pickSequence(sequenceId);
    const cache = new Map<number, HTMLImageElement>();
    const pending = new Map<number, Promise<void>>();
    const bootSettled = new Set<number>();
    const bootCount = Math.min(bootFrames, source.fileCount);
    const camera = effect === "camera";
    const chroma = camera && !source.mobile;
    let disposed = false;
    let trigger: { kill: () => void; progress: number } | null = null;
    let observer: IntersectionObserver | null = null;
    let introRaf = 0;
    let introActive = false;
    let glitchUntil = 0;
    let glitchRaf = 0;
    let drawnIndex: number | null = null;
    let stillTimer = 0;
    const stills = new Map<number, HTMLImageElement>();
    const stillPath = camera ? null : source.stillPath;

    const context = canvas.getContext("2d", { alpha: !camera });
    if (!context) return;
    const red = chroma ? document.createElement("canvas") : null;
    const cyan = chroma ? document.createElement("canvas") : null;
    const redCtx = red?.getContext("2d") ?? null;
    const cyanCtx = cyan?.getContext("2d") ?? null;

    const resize = () => {
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (!cssWidth || !cssHeight) return;
      const ratio = camera ? 1 : Math.min(window.devicePixelRatio || 1, 2, 3840 / cssWidth);
      const width = Math.max(1, Math.round(cssWidth * ratio));
      const height = Math.max(1, Math.round(cssHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        for (const extra of [red, cyan]) {
          if (!extra) continue;
          extra.width = width;
          extra.height = height;
        }
      }
    };

    let nearestIndex: number | null = null;
    const nearest = (target: number) => {
      const exact = cache.get(target);
      nearestIndex = target;
      if (exact) return exact;
      let best: HTMLImageElement | null = null;
      let bestDistance = Number.POSITIVE_INFINITY;
      nearestIndex = null;
      for (const [index, image] of cache) {
        const distance = Math.abs(index - target);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = image;
          nearestIndex = index;
        }
      }
      return best;
    };

    const tinted = (
      target: CanvasRenderingContext2D,
      image: HTMLImageElement,
      color: string,
      rect: [number, number, number, number],
    ) => {
      const { width, height } = target.canvas;
      target.globalCompositeOperation = "source-over";
      target.clearRect(0, 0, width, height);
      target.drawImage(image, ...rect);
      target.globalCompositeOperation = "multiply";
      target.fillStyle = color;
      target.fillRect(0, 0, width, height);
      target.globalCompositeOperation = "source-over";
    };

    const paint = () => {
      if (disposed) return;
      resize();
      const width = canvas.width;
      const height = canvas.height;
      const target = fileIndexForFrame(frameRef.current, source);
      const image = stills.get(target) ?? nearest(target);
      if (!image) return;
      drawnIndex = stills.has(target) ? target : nearestIndex;
      context.clearRect(0, 0, width, height);

      const portrait = canvas.clientHeight > canvas.clientWidth;
      let scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      let dx = 0;
      let dy = 0;
      if (fit === "hero") {
        const layout = heroLayout(frameRef.current, portrait);
        if (portrait) {
          const band = (height * 0.62) / image.naturalHeight;
          const contain = (width / image.naturalWidth) * 1.2;
          scale = band + (contain - band) * layout.blend;
        } else {
          scale *= layout.scale;
        }
        dx = layout.dx * width;
        dy = layout.dy * height;
      }
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const rect: [number, number, number, number] = [
        (width - drawWidth) / 2 + dx,
        (height - drawHeight) / 2 + dy,
        drawWidth,
        drawHeight,
      ];
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = stills.has(target) ? "high" : "medium";

      if (chroma && redCtx && cyanCtx && red && cyan) {
        const shift = Math.max(1, Math.round(1.5 * (window.devicePixelRatio || 1)));
        tinted(redCtx, image, "#ff0000", rect);
        tinted(cyanCtx, image, "#00ffff", rect);
        context.drawImage(red, -shift, 0);
        context.globalCompositeOperation = "lighter";
        context.drawImage(cyan, shift, 0);
        context.globalCompositeOperation = "source-over";
      } else {
        context.drawImage(image, ...rect);
      }

      if (camera) {
        context.globalCompositeOperation = "soft-light";
        context.globalAlpha = 0.35;
        context.fillStyle = "#3d5d7c";
        context.fillRect(0, 0, width, height);
        context.globalAlpha = 1;
        context.globalCompositeOperation = "source-over";
      }

      if (performance.now() < glitchUntil) {
        for (let band = 0; band < 3; band += 1) {
          const y = Math.random() * height * 0.9;
          const h = height * (0.015 + Math.random() * 0.06);
          const offset = (Math.random() - 0.5) * width * 0.05;
          context.drawImage(canvas, 0, y, width, h, offset, y, width, h);
        }
      }
    };

    const runGlitch = () => {
      glitchUntil = performance.now() + 110;
      cancelAnimationFrame(glitchRaf);
      const loop = () => {
        paint();
        if (performance.now() < glitchUntil) glitchRaf = requestAnimationFrame(loop);
        else paint();
      };
      glitchRaf = requestAnimationFrame(loop);
    };

    const loadStill = () => {
      if (!stillPath || disposed || introActive) return;
      const index = fileIndexForFrame(frameRef.current, source);
      if (stills.has(index)) return;
      const image = new Image();
      image.decoding = "async";
      image.src = frameUrl(stillPath, index);
      image
        .decode()
        .then(() => {
          if (disposed) return;
          stills.set(index, image);
          while (stills.size > 3) {
            const oldest = stills.keys().next().value;
            if (oldest === undefined) break;
            stills.delete(oldest);
          }
          if (fileIndexForFrame(frameRef.current, source) === index) paint();
        })
        .catch(() => {});
    };

    const scheduleStill = () => {
      if (!stillPath) return;
      window.clearTimeout(stillTimer);
      stillTimer = window.setTimeout(loadStill, 180);
    };

    const setFrame = (frame: number) => {
      scheduleStill();
      const next = Math.min(source.frames, Math.max(1, frame));
      const previous = frameRef.current;
      frameRef.current = next;
      onFrameRef.current(next);
      const cuts = glitchRef.current;
      if (cuts?.some((cut) => (previous < cut && next >= cut) || (previous >= cut && next < cut))) {
        runGlitch();
        return;
      }
      paint();
    };

    const scrollFrame = (progress: number) =>
      startFrame + Math.round(progress * (source.frames - startFrame));

    const loadOne = (index: number) => {
      if (index < 1 || index > source.fileCount) return Promise.resolve();
      const existing = pending.get(index);
      if (existing) return existing;
      const task = new Promise<void>((resolve) => {
        const image = new Image();
        image.decoding = "async";
        image.src = frameUrl(source.basePath, index);
        const finish = () => {
          if (image.naturalWidth > 0) cache.set(index, image);
          if (index <= bootCount && !bootSettled.has(index)) {
            bootSettled.add(index);
            onBootRef.current?.(bootSettled.size / bootCount);
          }
          if (!disposed) {
            const target = fileIndexForFrame(frameRef.current, source);
            if (drawnIndex === null || Math.abs(index - target) < Math.abs(drawnIndex - target)) paint();
          }
          resolve();
        };
        image.onload = () => {
          image.decode().then(finish, finish);
        };
        image.onerror = finish;
      });
      pending.set(index, task);
      return task;
    };

    const runPool = async (indexes: number[], limit: number) => {
      let cursor = 0;
      const worker = async () => {
        while (cursor < indexes.length && !disposed) {
          const index = indexes[cursor];
          cursor += 1;
          await loadOne(index);
        }
      };
      await Promise.all(Array.from({ length: Math.min(limit, indexes.length) }, () => worker()));
    };

    const firstFile = fileIndexForFrame(playIntro ? 1 : startFrame, source);
    const bootIndexes = Array.from({ length: bootCount }, (_, index) => index + 1);
    const stepped: number[] = [];
    for (let index = 8; index <= source.fileCount; index += 8) stepped.push(index);
    const rest: number[] = [];
    for (let index = 1; index <= source.fileCount; index += 1) {
      if (index > bootCount && index % 8 !== 0) rest.push(index);
    }

    const playIntroFrames = () => {
      introActive = true;
      const from = 1;
      const to = startFrame;
      const begin = performance.now();
      const tick = (now: number) => {
        if (!introActive || disposed) return;
        const t = Math.min(1, (now - begin) / INTRO_DURATION);
        const eased = 1 - (1 - t) ** 2;
        setFrame(Math.round(from + (to - from) * eased));
        if (t < 1) {
          introRaf = requestAnimationFrame(tick);
          return;
        }
        introActive = false;
        setFrame(scrollFrame(trigger?.progress ?? 0));
      };
      introRaf = requestAnimationFrame(tick);
    };

    const startLoads = async () => {
      await loadOne(firstFile);
      if (disposed) return;
      await runPool(bootIndexes, 8);
      if (disposed) return;
      if (playIntro && (trigger?.progress ?? 0) < 0.01) playIntroFrames();
      else if (playIntro) setFrame(scrollFrame(trigger?.progress ?? 0));
      await runPool(stepped, 6);
      if (disposed) return;
      await runPool(rest, 4);
    };

    const resizeObserver = new ResizeObserver(() => paint());
    resizeObserver.observe(canvas);

    setFrame(playIntro ? 1 : startFrame);

    const start = async () => {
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
        scrub: 0.5,
        onUpdate: (self) => {
          if (introActive) {
            if (self.progress < 0.01) return;
            introActive = false;
            cancelAnimationFrame(introRaf);
          }
          const next = scrollFrame(self.progress);
          if (next === frameRef.current) return;
          setFrame(next);
        },
      });
      if (preload === "near") {
        observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer?.disconnect();
            observer = null;
            void startLoads();
          },
          { rootMargin: "100% 0px 100% 0px" },
        );
        observer.observe(section);
        return;
      }
      await startLoads();
    };

    void start();

    return () => {
      disposed = true;
      introActive = false;
      cancelAnimationFrame(introRaf);
      cancelAnimationFrame(glitchRaf);
      window.clearTimeout(stillTimer);
      resizeObserver.disconnect();
      observer?.disconnect();
      trigger?.kill();
    };
  }, [section, sequenceId, preload, fit, bootFrames, startFrame, playIntro, effect]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    />
  );
}

export type { SequenceSource };
