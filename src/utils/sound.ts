let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function playTone(freq: number, durationMs = 110, type: OscillatorType = 'sine', volume = 0.06, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
}

export function playChime(enabled = true): void {
  playTone(523.25, 130, 'sine', 0.05, enabled);
  window.setTimeout(() => playTone(659.25, 180, 'sine', 0.05, enabled), 80);
}

export function playShutter(enabled = true): void {
  playTone(920, 45, 'triangle', 0.06, enabled);
  window.setTimeout(() => playTone(320, 90, 'square', 0.03, enabled), 45);
}

export function playWin(enabled = true): void {
  playTone(523.25, 120, 'sine', 0.055, enabled);
  window.setTimeout(() => playTone(659.25, 120, 'sine', 0.055, enabled), 95);
  window.setTimeout(() => playTone(783.99, 240, 'sine', 0.06, enabled), 190);
}
