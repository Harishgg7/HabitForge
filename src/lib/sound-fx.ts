// Procedural Web Audio API sound effects — zero external audio assets required.

export type ForgeSoundType =
  | "tick"
  | "hit"
  | "combo"
  | "wrong"
  | "reforge"
  | "levelup"
  | "chest";

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  startOffset = 0,
  type: OscillatorType = "triangle",
  gainPeak = 0.08,
  endFreq?: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playForgeSound(sound: ForgeSoundType, enabled = true) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    switch (sound) {
      case "tick":
        playTone(ctx, 640, 0.06, 0, "sine", 0.04, 780);
        break;
      case "hit":
        playTone(ctx, 523.25, 0.12, 0, "triangle", 0.08);
        playTone(ctx, 659.25, 0.16, 0.07, "triangle", 0.08);
        break;
      case "combo":
        playTone(ctx, 587.33, 0.1, 0, "triangle", 0.08);
        playTone(ctx, 783.99, 0.12, 0.06, "triangle", 0.09);
        playTone(ctx, 1046.5, 0.2, 0.12, "sine", 0.09);
        break;
      case "wrong":
        playTone(ctx, 240, 0.14, 0, "sawtooth", 0.045, 170);
        break;
      case "reforge":
        // Metallic anvil strike + warm harmonic shimmer
        playTone(ctx, 880, 0.09, 0, "square", 0.05, 440);
        playTone(ctx, 440, 0.18, 0.04, "triangle", 0.09);
        playTone(ctx, 659.25, 0.22, 0.11, "sine", 0.08);
        playTone(ctx, 1174.66, 0.28, 0.17, "sine", 0.06);
        break;
      case "chest":
        playTone(ctx, 523.25, 0.11, 0, "triangle", 0.08);
        playTone(ctx, 659.25, 0.11, 0.08, "triangle", 0.08);
        playTone(ctx, 783.99, 0.12, 0.16, "triangle", 0.085);
        playTone(ctx, 1046.5, 0.32, 0.24, "sine", 0.1);
        break;
      case "levelup":
        playTone(ctx, 440, 0.11, 0, "triangle", 0.08);
        playTone(ctx, 554.37, 0.11, 0.09, "triangle", 0.08);
        playTone(ctx, 659.25, 0.12, 0.18, "triangle", 0.09);
        playTone(ctx, 880, 0.36, 0.27, "sine", 0.1);
        break;
    }
  } catch {
    // Ignore audio playback errors in restricted environments
  }
}
