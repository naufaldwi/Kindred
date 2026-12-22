export type PhotoboxCountdownSec = 2 | 5 | 10 | 15 | 30;
export const PHOTOBOX_COUNTDOWN_OPTIONS: readonly PhotoboxCountdownSec[] = [2, 5, 10, 15, 30] as const;

export const DUO_CODE_PATTERN = /^DUO-[A-Z0-9]{6}$/;
const DUO_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function isValidCountdownSec(value: number): value is PhotoboxCountdownSec {
  return (PHOTOBOX_COUNTDOWN_OPTIONS as readonly number[]).includes(value);
}

export function generateDuoCode(rng: () => number = Math.random): string {
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.min(DUO_ALPHABET.length - 1, Math.floor(Math.max(0, rng()) * DUO_ALPHABET.length));
    suffix += DUO_ALPHABET[idx];
  }
  return `DUO-${suffix}`;
}

export function normalizeDuoCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('DUO-')) {
    return `DUO-${cleaned.slice(4).replace(/-/g, '').slice(0, 6)}`;
  }
  const bare = cleaned.replace(/-/g, '').replace(/^DUO/, '').slice(0, 6);
  if (bare.length === 6 && !cleaned.includes('-')) {
    return `DUO-${bare}`;
  }
  return cleaned.slice(0, 10);
}

export function isValidDuoCode(code: string): boolean {
  return DUO_CODE_PATTERN.test(code);
}

/**
 * Computes remaining whole seconds (ceil) until captureAtMs.
 * Returns 0 once the target timestamp is reached or passed.
 */
export function computeRemainingSeconds(captureAtMs: number, nowMs: number = Date.now()): number {
  const diff = captureAtMs - nowMs;
  if (diff <= 0) return 0;
  return Math.ceil(diff / 1000);
}

export function makeDuoFrameDocId(role: 'host' | 'guest', slot: number): string {
  const safeSlot = Math.max(0, Math.min(3, Math.floor(slot)));
  return `${role}_${safeSlot}`;
}

export function formatCountdownLabel(seconds: number): string {
  return `${seconds}s`;
}
