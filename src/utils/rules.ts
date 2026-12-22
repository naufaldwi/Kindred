import type { DateBudget, DatePlan, DateVibe } from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecentDays(count: number, now: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push(todayIso(dt));
  }
  return days;
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function formatShortDate(iso: string): string {
  if (!DATE_PATTERN.test(iso)) return iso;
  const dt = parseLocalDate(iso);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function computeDaysTogether(anniversaryIso: string, now: Date = new Date()): number {
  if (!DATE_PATTERN.test(anniversaryIso)) return 0;
  const start = parseLocalDate(anniversaryIso).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diff = Math.floor((today - start) / 86_400_000);
  return Math.max(0, diff);
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  nextDateIso: string;
  isToday: boolean;
  isPast: boolean;
}

export function getNextOccurrence(dateIso: string, recurring: boolean, now: Date = new Date()): Date {
  const base = parseLocalDate(dateIso);
  if (!recurring) return base;

  const candidate = new Date(now.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  if (candidate.getTime() < todayStart.getTime()) {
    candidate.setFullYear(now.getFullYear() + 1);
  }
  return candidate;
}

export function computeCountdown(dateIso: string, recurring: boolean, now: Date = new Date()): CountdownParts {
  const target = getNextOccurrence(dateIso, recurring, now);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const isToday =
    target.getFullYear() === todayStart.getFullYear() &&
    target.getMonth() === todayStart.getMonth() &&
    target.getDate() === todayStart.getDate();

  const diffMs = target.getTime() - now.getTime();
  if (isToday) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      nextDateIso: todayIso(target),
      isToday: true,
      isPast: false,
    };
  }
  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      nextDateIso: todayIso(target),
      isToday: false,
      isPast: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    nextDateIso: todayIso(target),
    isToday: false,
    isPast: false,
  };
}

export function computeStreak(dates: string[], now: Date = new Date()): number {
  const set = new Set(dates);
  let streak = 0;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(todayIso(start))) {
    start.setDate(start.getDate() - 1);
  }
  while (set.has(todayIso(start))) {
    streak += 1;
    start.setDate(start.getDate() - 1);
  }
  return streak;
}

export function toggleDateInList(dates: string[], targetDate: string, maxItems = 60): string[] {
  const set = new Set(dates);
  if (set.has(targetDate)) {
    set.delete(targetDate);
  } else {
    set.add(targetDate);
  }
  return Array.from(set).sort().slice(-maxItems);
}

export function clampGoalProgress(value: number): { progress: number; completed: boolean } {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return { progress: clamped, completed: clamped >= 100 };
}

export function pickRandomDateIdea(
  dates: DatePlan[],
  vibeFilter: DateVibe | 'all',
  budgetFilter: DateBudget | 'all',
  rng: () => number = Math.random
): DatePlan | null {
  const pool = dates.filter((d) => {
    if (d.status === 'completed') return false;
    if (vibeFilter !== 'all' && d.vibe !== vibeFilter) return false;
    if (budgetFilter !== 'all' && d.budget !== budgetFilter) return false;
    return true;
  });
  if (pool.length === 0) return null;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx];
}

// --- Tic-Tac-Toe pure rules ---
export type CellMark = 'A' | 'B' | null;

export const WINNING_LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export interface BoardResult {
  winner: 'A' | 'B' | 'draw' | null;
  line: [number, number, number] | null;
}

export function evaluateTicTacToe(board: CellMark[]): BoardResult {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

export function chooseBotMove(board: CellMark[]): number {
  const open = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (open.length === 0) return -1;

  // 1. Try winning move for B
  for (const idx of open) {
    const next = [...board];
    next[idx] = 'B';
    if (evaluateTicTacToe(next).winner === 'B') return idx;
  }
  // 2. Block A's immediate win
  for (const idx of open) {
    const next = [...board];
    next[idx] = 'A';
    if (evaluateTicTacToe(next).winner === 'A') return idx;
  }
  // 3. Center, corners, edges
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return corners[0];
  return open[0];
}

// --- Memory Match pure rules ---
export interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

export const MEMORY_SYMBOLS: ReadonlyArray<{ pairId: string; label: string; symbol: string }> = [
  { pairId: 'coffee', label: 'Morning Coffee', symbol: 'coffee' },
  { pairId: 'compass', label: 'Road Trip', symbol: 'compass' },
  { pairId: 'camera', label: 'Film Roll', symbol: 'camera' },
  { pairId: 'music', label: 'Slow Dance', symbol: 'music' },
  { pairId: 'moon', label: 'Night Walk', symbol: 'moon' },
  { pairId: 'utensils', label: 'Pasta Night', symbol: 'utensils' },
];

export function createMemoryDeck(rng: () => number = Math.random): MemoryCard[] {
  const deck: MemoryCard[] = [];
  MEMORY_SYMBOLS.forEach((item) => {
    deck.push({ uid: `${item.pairId}-1`, ...item, flipped: false, matched: false });
    deck.push({ uid: `${item.pairId}-2`, ...item, flipped: false, matched: false });
  });
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function sanitizeInviteCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
}
