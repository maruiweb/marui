export type Sfx = "rack" | "shot";

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function noiseBuffer(ctx: AudioContext) {
  if (noise) return noise;
  const length = Math.floor(ctx.sampleRate * 0.5);
  noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
  return noise;
}

/** Must run inside a user gesture, otherwise browsers keep the context suspended. */
export function unlockSfx() {
  if (typeof window === "undefined") return;
  const Ctor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  context ??= new Ctor();
  if (context.state === "suspended") void context.resume();
}

function burst(
  ctx: AudioContext,
  out: AudioNode,
  at: number,
  { freq, q, gain, decay, type = "bandpass" }: { freq: number; q: number; gain: number; decay: number; type?: BiquadFilterType },
) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  source.connect(filter).connect(env).connect(out);
  source.start(at);
  source.stop(at + decay + 0.02);
}

function ping(ctx: AudioContext, out: AudioNode, at: number, freq: number, gain: number, decay: number) {
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.82, at + decay);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

export function playSfx(name: Sfx) {
  const ctx = context;
  if (!ctx || ctx.state !== "running") return;
  const out = ctx.createGain();
  out.gain.value = 0.55;
  out.connect(ctx.destination);
  const now = ctx.currentTime + 0.01;

  if (name === "rack") {
    // Slide back, short slide, slide forward.
    burst(ctx, out, now, { freq: 2600, q: 6, gain: 0.7, decay: 0.07 });
    ping(ctx, out, now, 1850, 0.12, 0.09);
    burst(ctx, out, now + 0.03, { freq: 900, q: 1.2, gain: 0.18, decay: 0.12, type: "lowpass" });
    burst(ctx, out, now + 0.19, { freq: 3200, q: 7, gain: 0.8, decay: 0.06 });
    ping(ctx, out, now + 0.19, 2300, 0.14, 0.08);
    burst(ctx, out, now + 0.2, { freq: 700, q: 1.4, gain: 0.22, decay: 0.1, type: "lowpass" });
    return;
  }

  // Gas pop: soft thump plus a quick hiss, no gunshot crack.
  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(180, now);
  thump.frequency.exponentialRampToValueAtTime(55, now + 0.12);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(0.6, now + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  thump.connect(env).connect(out);
  thump.start(now);
  thump.stop(now + 0.18);
  burst(ctx, out, now, { freq: 1400, q: 0.8, gain: 0.55, decay: 0.08, type: "lowpass" });
  burst(ctx, out, now + 0.02, { freq: 5200, q: 0.9, gain: 0.16, decay: 0.32, type: "highpass" });
}
