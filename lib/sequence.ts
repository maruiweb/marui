export const TIMELINE_FRAMES = 240;
export const INTRO_FRAMES = 48;
export const INTRO_DURATION = 1600;
export const OUTRO_FROM = 209;
export const OUTRO_TO = 240;

export const HERO_PHASES = [
  { id: "barrel", index: "01", from: 77, to: 124, code: "BARREL LOCK" },
  { id: "pump", index: "02", from: 125, to: 160, code: "PUMP ACTION" },
  { id: "spread", index: "03", from: 161, to: 208, code: "3-SHOT" },
] as const;

export type HeroPhase = (typeof HERO_PHASES)[number];

export type SequenceId = "m870-hero" | "m870-hala";

const SEQUENCE_FILES: Record<SequenceId, { frames: number; mobileFiles: number }> = {
  "m870-hero": { frames: 240, mobileFiles: 120 },
  "m870-hala": { frames: 284, mobileFiles: 142 },
};

export type SequenceSource = {
  id: SequenceId;
  basePath: string;
  fileCount: number;
  frames: number;
  mobile: boolean;
  stillPath: string | null;
};

export function pickSequence(id: SequenceId = "m870-hero"): SequenceSource {
  const spec = SEQUENCE_FILES[id];
  const wide = window.innerWidth >= 1024;
  const retina = window.devicePixelRatio >= 1.5;
  if (!wide) {
    return {
      id,
      basePath: `/sequences/${id}/mobile`,
      fileCount: spec.mobileFiles,
      frames: spec.frames,
      mobile: true,
      stillPath: null,
    };
  }
  return {
    id,
    basePath: `/sequences/${id}/desktop`,
    fileCount: spec.frames,
    frames: spec.frames,
    mobile: false,
    stillPath: retina ? `/sequences/${id}/desktop-2x` : null,
  };
}

export function frameUrl(basePath: string, fileIndex: number) {
  return `${basePath}/frame_${String(fileIndex).padStart(4, "0")}.webp`;
}

export function fileIndexForFrame(timelineFrame: number, source: SequenceSource) {
  const frame = Math.min(source.frames, Math.max(1, timelineFrame));
  if (!source.mobile) return frame;
  return Math.min(source.fileCount, Math.max(1, Math.ceil(frame / 2)));
}

export function heroPhaseAt(frame: number): HeroPhase | null {
  return HERO_PHASES.find((phase) => frame >= phase.from && frame <= phase.to) ?? null;
}

export function heroTextVisibility(frame: number) {
  if (frame < 24) return 0;
  if (frame < 44) return (frame - 24) / 20;
  if (frame <= 60) return 1;
  if (frame >= 76) return 0;
  return 1 - (frame - 60) / 16;
}

export function outroBlend(frame: number) {
  if (frame <= OUTRO_FROM) return 0;
  const t = Math.min(1, (frame - OUTRO_FROM) / (OUTRO_TO - OUTRO_FROM));
  return 1 - (1 - t) ** 3;
}

export function heroLayout(frame: number, portrait: boolean) {
  const blend = outroBlend(frame);
  if (portrait) return { blend, scale: 1, dx: 0, dy: -0.1 * blend };
  return { blend, scale: 1 - 0.38 * blend, dx: -0.15 * blend, dy: 0 };
}
