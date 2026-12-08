"use client";

import { cs } from "@/lib/content";
import { useSound } from "@/components/SiteShell";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { enabled, toggle } = useSound();

  return (
    <button
      type="button"
      aria-pressed={enabled}
      title={cs.sound.hint}
      onClick={toggle}
      className={`inline-flex min-h-11 items-center font-mono text-[10px] tracking-[0.22em] text-muted uppercase ${className}`}
    >
      <span aria-hidden className={`mr-2 size-1.5 ${enabled ? "bg-signal" : "bg-od"}`} />
      SND · {enabled ? cs.sound.on : cs.sound.off}
    </button>
  );
}
