// Pure helpers for long-distance 2-device Duo Games and player identity/score attribution

import type { CoupleRoom, OnlineGameId } from '../types';

export const PLAY_CODE_PATTERN = /^PLAY-[A-Z0-9]{6}$/;
const PLAY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const ONLINE_GAME_IDS: readonly OnlineGameId[] = [
  'uno',
  'monopoly',
  'snakes',
  'tic-tac-toe',
  'memory-match',
] as const;

export function generatePlayCode(rng: () => number = Math.random): string {
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.min(PLAY_ALPHABET.length - 1, Math.floor(Math.max(0, rng()) * PLAY_ALPHABET.length));
    suffix += PLAY_ALPHABET[idx];
  }
  return `PLAY-${suffix}`;
}

export function normalizePlayCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('PLAY-')) {
    return `PLAY-${cleaned.slice(5).replace(/-/g, '').slice(0, 6)}`;
  }
  const bare = cleaned.replace(/-/g, '').replace(/^PLAY/, '').slice(0, 6);
  if (bare.length === 6 && !cleaned.includes('-')) {
    return `PLAY-${bare}`;
  }
  return cleaned.slice(0, 11);
}

export function isValidPlayCode(code: string): boolean {
  return PLAY_CODE_PATTERN.test(code);
}

export type GamePlayMode = 'online' | 'bot' | 'local';

/**
 * Resolves display names for seat A and seat B based on who is actually logged in!
 * Fixes the bug where Partner B playing vs Bot saw Partner A's name winning.
 */
export function resolveGamePlayers(params: {
  room: Pick<CoupleRoom, 'partnerAName' | 'partnerBName'>;
  myRole: 'a' | 'b';
  mode: GamePlayMode;
  botName: string;
  waitingLabel: string;
  onlineHostName?: string;
  onlineGuestName?: string;
}): { seatAName: string; seatBName: string; myName: string; partnerName: string } {
  const nameA = params.room.partnerAName || 'A';
  const nameB = params.room.partnerBName || params.waitingLabel;
  const myName = params.myRole === 'a' ? nameA : nameB;
  const partnerName = params.myRole === 'a' ? nameB : nameA;

  if (params.mode === 'bot') {
    return {
      seatAName: myName,
      seatBName: params.botName,
      myName,
      partnerName,
    };
  }

  if (params.mode === 'online') {
    return {
      seatAName: params.onlineHostName || myName,
      seatBName: params.onlineGuestName || params.waitingLabel,
      myName,
      partnerName,
    };
  }

  return {
    seatAName: nameA,
    seatBName: nameB,
    myName,
    partnerName,
  };
}

/**
 * Maps a game seat winner ('A' | 'B' | 'draw') into room scoreboard attribution ('a' | 'b' | 'draw' | 'bot').
 * - In vs Bot mode: human win credits myRole ('a' or 'b'); bot win returns 'bot' (never falsely credits partner!).
 * - In Online mode: maps host/guest seat back to each player's actual room role ('a' or 'b').
 * - In Local pass-and-play mode: seat A = 'a', seat B = 'b'.
 */
export function mapSeatWinnerToRoomOutcome(params: {
  seatWinner: 'A' | 'B' | 'draw';
  mode: GamePlayMode;
  myRole: 'a' | 'b';
  hostRole?: 'a' | 'b';
  guestRole?: 'a' | 'b';
}): 'a' | 'b' | 'draw' | 'bot' {
  if (params.seatWinner === 'draw') return 'draw';

  if (params.mode === 'bot') {
    return params.seatWinner === 'A' ? params.myRole : 'bot';
  }

  if (params.mode === 'online') {
    const hRole = params.hostRole ?? params.myRole;
    const gRole = params.guestRole ?? (hRole === 'a' ? 'b' : 'a');
    return params.seatWinner === 'A' ? hRole : gRole;
  }

  return params.seatWinner === 'A' ? 'a' : 'b';
}
