"use client";

import { useEffect, useRef } from "react";

function noiseTile(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.random() * 255;
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

export function Grain({
  opacity,
  live = true,
  fps = 24,
  blend = "normal",
}: {
  opacity: number;
  live?: boolean;
  fps?: number;
  blend?: "normal" | "overlay" | "soft-light";
}) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = layer.current;
    const host = node?.parentElement;
    if (!node || !host) return;
    const small = window.innerWidth < 1024;
    const tile = small ? 96 : 128;
    const size = Math.round(tile * (small ? 2 : 1.5));
    node.style.backgroundImage = `url(${noiseTile(tile)})`;
    node.style.backgroundSize = `${size}px`;
    node.style.inset = `-${size}px`;
    if (!live) return;

    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / fps) return;
      last = now;
      const x = Math.floor(Math.random() * size);
      const y = Math.floor(Math.random() * size);
      node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) raf = requestAnimationFrame(loop);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [live, fps]);

  return (
    <div
      ref={layer}
      aria-hidden
      className="pointer-events-none absolute will-change-transform"
      style={{ opacity, mixBlendMode: blend }}
    />
  );
}
