// Pure rules & math for Couple Monopoly (16-space loop) and Snakes & Ladders (64-tile 8x8)

// ==================== COUPLE MONOPOLY ====================
export type MonopolySpaceType = 'start' | 'property' | 'chance' | 'rest' | 'tax';

export const MONOPOLY_STARTING_CASH = 600;
export const MONOPOLY_PASS_START_BONUS = 80;
export const MONOPOLY_MAX_ROUNDS = 16; // Each player gets 8 rolls max
export const MONOPOLY_WIN_PROPERTIES = 5; // Owning 5 of 8 properties wins immediately

export interface MonopolySpace {
  index: number;
  key: string;
  name: string;
  type: MonopolySpaceType;
  color: string;
  price: number;
  rent: number;
}

export const MONOPOLY_SPACES: readonly MonopolySpace[] = [
  { index: 0, key: 'start', name: 'Start', type: 'start', color: '#3f6212', price: 0, rent: 0 },
  { index: 1, key: 'bakery', name: 'Bakery', type: 'property', color: '#b45309', price: 110, rent: 55 },
  { index: 2, key: 'loveNote', name: 'Love Note', type: 'chance', color: '#be123c', price: 0, rent: 0 },
  { index: 3, key: 'cafe', name: 'Cafe Corner', type: 'property', color: '#b45309', price: 130, rent: 65 },
  { index: 4, key: 'break', name: 'Date Break', type: 'rest', color: '#5c5b57', price: 0, rent: 0 },
  { index: 5, key: 'bookshop', name: 'Bookshop', type: 'property', color: '#0369a1', price: 160, rent: 80 },
  { index: 6, key: 'pottery', name: 'Pottery', type: 'property', color: '#0369a1', price: 180, rent: 95 },
  { index: 7, key: 'tax', name: 'Dinner Bill', type: 'tax', color: '#9f1239', price: 0, rent: 110 },
  { index: 8, key: 'movie', name: 'Movie Night', type: 'rest', color: '#5c5b57', price: 0, rent: 0 },
  { index: 9, key: 'market', name: 'Night Market', type: 'property', color: '#6d28d9', price: 210, rent: 115 },
  { index: 10, key: 'loveNote', name: 'Love Note', type: 'chance', color: '#be123c', price: 0, rent: 0 },
  { index: 11, key: 'jazz', name: 'Rooftop Jazz', type: 'property', color: '#6d28d9', price: 230, rent: 125 },
  { index: 12, key: 'coffee', name: 'Coffee Stop', type: 'rest', color: '#5c5b57', price: 0, rent: 0 },
  { index: 13, key: 'beach', name: 'Beach Cabin', type: 'property', color: '#0f766e', price: 260, rent: 145 },
  { index: 14, key: 'tax', name: 'Dinner Bill', type: 'tax', color: '#9f1239', price: 0, rent: 130 },
  { index: 15, key: 'kyoto', name: 'Kyoto Ryokan', type: 'property', color: '#be123c', price: 300, rent: 175 },
];

export const MONOPOLY_CHANCE_CARDS: ReadonlyArray<{ key: string; delta: number; text: string }> = [
  { key: 'jacket', delta: 100, text: 'Found $100 in your travel jacket!' },
  { key: 'bouquet', delta: -80, text: 'Surprise bouquet delivery (-$80).' },
  { key: 'trivia', delta: 90, text: 'Won trivia night! (+$90).' },
  { key: 'gelato', delta: -60, text: 'Late-night gelato run (-$60).' },
  { key: 'cashback', delta: 70, text: 'Date-night cashback (+$70).' },
];

export type MonopolyEventCode =
  | 'start'
  | 'buyOffer'
  | 'cantAfford'
  | 'paidRent'
  | 'ownSpot'
  | 'paidTax'
  | 'chance'
  | 'rest'
  | 'bought'
  | 'passed'
  | 'winBankrupt'
  | 'winMajority'
  | 'winNetWorth';

export interface MonopolyEvent {
  code: MonopolyEventCode;
  actor?: 'A' | 'B';
  other?: 'A' | 'B';
  diceSum?: number;
  spaceKey?: string;
  amount?: number;
  passedStart?: boolean;
  cardKey?: string;
}

export interface MonopolyPlayerState {
  position: number;
  cash: number;
}

export interface MonopolyState {
  players: { A: MonopolyPlayerState; B: MonopolyPlayerState };
  owners: Record<number, 'A' | 'B'>;
  turn: 'A' | 'B';
  round: number; // Counts completed turns (0..MONOPOLY_MAX_ROUNDS)
  lastDice: [number, number] | null;
  pendingBuyIndex: number | null;
  winner: 'A' | 'B' | null;
  winReason: 'bankrupt' | 'majority' | 'netWorth' | null;
  event: MonopolyEvent;
  eventLog: string; // English fallback for unit tests / logs
}

export function getMonopolyOwnedCount(owners: Record<number, 'A' | 'B'>, player: 'A' | 'B'): number {
  return Object.values(owners).filter((owner) => owner === player).length;
}

export function computeMonopolyNetWorth(
  state: Pick<MonopolyState, 'players' | 'owners'>,
  player: 'A' | 'B'
): number {
  const propValue = Object.entries(state.owners).reduce((sum, [idxStr, owner]) => {
    if (owner !== player) return sum;
    const sp = MONOPOLY_SPACES[Number(idxStr)];
    return sum + (sp ? sp.price : 0);
  }, 0);
  return state.players[player].cash + propValue;
}

function finalizeTurn(
  next: MonopolyState,
  nameA: string,
  nameB: string
): MonopolyState {
  if (next.winner || next.pendingBuyIndex !== null) return next;

  const ownedA = getMonopolyOwnedCount(next.owners, 'A');
  const ownedB = getMonopolyOwnedCount(next.owners, 'B');
  if (ownedA >= MONOPOLY_WIN_PROPERTIES) {
    return {
      ...next,
      winner: 'A',
      winReason: 'majority',
      event: { code: 'winMajority', actor: 'A', amount: ownedA },
      eventLog: `${nameA} owns ${ownedA} spots and wins!`,
    };
  }
  if (ownedB >= MONOPOLY_WIN_PROPERTIES) {
    return {
      ...next,
      winner: 'B',
      winReason: 'majority',
      event: { code: 'winMajority', actor: 'B', amount: ownedB },
      eventLog: `${nameB} owns ${ownedB} spots and wins!`,
    };
  }

  if (next.round >= MONOPOLY_MAX_ROUNDS) {
    const nwA = computeMonopolyNetWorth(next, 'A');
    const nwB = computeMonopolyNetWorth(next, 'B');
    const winner: 'A' | 'B' =
      nwA > nwB ? 'A' : nwB > nwA ? 'B' : next.players.A.cash >= next.players.B.cash ? 'A' : 'B';
    const winNw = winner === 'A' ? nwA : nwB;
    const winnerName = winner === 'A' ? nameA : nameB;
    return {
      ...next,
      winner,
      winReason: 'netWorth',
      event: { code: 'winNetWorth', actor: winner, amount: winNw },
      eventLog: `Round ${MONOPOLY_MAX_ROUNDS} complete! ${winnerName} wins with $${winNw} net worth.`,
    };
  }

  return next;
}

export function createInitialMonopolyState(): MonopolyState {
  return {
    players: {
      A: { position: 0, cash: MONOPOLY_STARTING_CASH },
      B: { position: 0, cash: MONOPOLY_STARTING_CASH },
    },
    owners: {},
    turn: 'A',
    round: 0,
    lastDice: null,
    pendingBuyIndex: null,
    winner: null,
    winReason: null,
    event: { code: 'start' },
    eventLog: 'Roll the dice to begin.',
  };
}

export function applyMonopolyRoll(
  state: MonopolyState,
  d1: number,
  d2: number,
  nameA: string,
  nameB: string,
  rng: () => number = Math.random
): MonopolyState {
  if (state.winner || state.pendingBuyIndex !== null) return state;

  const actor = state.turn;
  const other: 'A' | 'B' = actor === 'A' ? 'B' : 'A';
  const actorName = actor === 'A' ? nameA : nameB;
  const otherName = other === 'A' ? nameA : nameB;
  const cur = state.players[actor];
  const steps = d1 + d2;
  const rawPos = cur.position + steps;
  const passedStart = rawPos >= MONOPOLY_SPACES.length;
  const nextPos = rawPos % MONOPOLY_SPACES.length;
  const space = MONOPOLY_SPACES[nextPos];

  let nextCash = cur.cash + (passedStart ? MONOPOLY_PASS_START_BONUS : 0);
  let otherCash = state.players[other].cash;
  let pendingBuyIndex: number | null = null;
  let event: MonopolyEvent = {
    code: 'rest',
    actor,
    diceSum: steps,
    spaceKey: space.key,
    passedStart,
  };
  let eventLog = `${actorName} rolled ${steps} → ${space.name}`;
  if (passedStart) eventLog += ` (+$${MONOPOLY_PASS_START_BONUS})`;

  if (space.type === 'property') {
    const owner = state.owners[nextPos];
    if (!owner) {
      if (nextCash >= space.price) {
        pendingBuyIndex = nextPos;
        event = { code: 'buyOffer', actor, diceSum: steps, spaceKey: space.key, amount: space.price, passedStart };
        eventLog += `. Available for $${space.price}.`;
      } else {
        event = { code: 'cantAfford', actor, diceSum: steps, spaceKey: space.key, amount: space.price, passedStart };
        eventLog += `. Not enough cash ($${space.price}).`;
      }
    } else if (owner === other) {
      nextCash -= space.rent;
      otherCash += space.rent;
      event = { code: 'paidRent', actor, other, diceSum: steps, spaceKey: space.key, amount: space.rent, passedStart };
      eventLog += `. Paid $${space.rent} rent to ${otherName}.`;
    } else {
      event = { code: 'ownSpot', actor, diceSum: steps, spaceKey: space.key, passedStart };
      eventLog += '. Your own spot!';
    }
  } else if (space.type === 'tax') {
    nextCash -= space.rent;
    event = { code: 'paidTax', actor, diceSum: steps, spaceKey: space.key, amount: space.rent, passedStart };
    eventLog += `. Paid $${space.rent}.`;
  } else if (space.type === 'chance') {
    const card = MONOPOLY_CHANCE_CARDS[Math.floor(rng() * MONOPOLY_CHANCE_CARDS.length) % MONOPOLY_CHANCE_CARDS.length];
    nextCash += card.delta;
    event = {
      code: 'chance',
      actor,
      diceSum: steps,
      spaceKey: space.key,
      amount: card.delta,
      cardKey: card.key,
      passedStart,
    };
    eventLog += `. ${card.text}`;
  }

  let winner: 'A' | 'B' | null = null;
  let winReason: MonopolyState['winReason'] = null;
  if (nextCash < 0) {
    winner = other;
    winReason = 'bankrupt';
    nextCash = 0;
    pendingBuyIndex = null;
    event = { code: 'winBankrupt', actor: other, other: actor };
    eventLog = `${actorName} ran out of cash. ${otherName} wins!`;
  }

  const nextState: MonopolyState = {
    players: {
      A: actor === 'A' ? { position: nextPos, cash: nextCash } : { ...state.players.A, cash: otherCash },
      B: actor === 'B' ? { position: nextPos, cash: nextCash } : { ...state.players.B, cash: otherCash },
    },
    owners: state.owners,
    turn: pendingBuyIndex !== null || winner ? actor : other,
    round: pendingBuyIndex !== null ? state.round : state.round + 1,
    lastDice: [d1, d2],
    pendingBuyIndex,
    winner,
    winReason,
    event,
    eventLog,
  };

  return finalizeTurn(nextState, nameA, nameB);
}

export function resolveMonopolyBuy(
  state: MonopolyState,
  buy: boolean,
  nameA: string,
  nameB: string
): MonopolyState {
  if (state.pendingBuyIndex === null || state.winner) return state;
  const idx = state.pendingBuyIndex;
  const space = MONOPOLY_SPACES[idx];
  const actor = state.turn;
  const other: 'A' | 'B' = actor === 'A' ? 'B' : 'A';
  const actorName = actor === 'A' ? nameA : nameB;

  let nextState: MonopolyState;
  if (buy && state.players[actor].cash >= space.price) {
    nextState = {
      ...state,
      players: {
        ...state.players,
        [actor]: {
          ...state.players[actor],
          cash: state.players[actor].cash - space.price,
        },
      },
      owners: { ...state.owners, [idx]: actor },
      turn: other,
      round: state.round + 1,
      pendingBuyIndex: null,
      event: { code: 'bought', actor, spaceKey: space.key, amount: space.price },
      eventLog: `${actorName} bought ${space.name} for $${space.price}!`,
    };
  } else {
    nextState = {
      ...state,
      turn: other,
      round: state.round + 1,
      pendingBuyIndex: null,
      event: { code: 'passed', actor, spaceKey: space.key },
      eventLog: `${actorName} passed on ${space.name}.`,
    };
  }

  return finalizeTurn(nextState, nameA, nameB);
}

// Grid coordinate (row, col) for 5x5 perimeter loop (indices 0..15)
export function getMonopolyGridCoords(index: number): { row: number; col: number } {
  if (index <= 4) return { row: 4, col: 4 - index }; // Bottom: right -> left
  if (index <= 8) return { row: 4 - (index - 4), col: 0 }; // Left: bottom -> top
  if (index <= 12) return { row: 0, col: index - 8 }; // Top: left -> right
  return { row: index - 12, col: 4 }; // Right: top -> bottom
}

// ==================== SNAKES & LADDERS (8x8 = 64 tiles) ====================
export const SNAKES_BOARD_SIZE = 8;
export const SNAKES_FINAL_TILE = 64;

export const LADDERS: Record<number, number> = {
  4: 18,
  12: 29,
  23: 42,
  34: 50,
  45: 59,
};

export const SNAKES: Record<number, number> = {
  20: 7,
  31: 15,
  47: 26,
  54: 36,
  62: 43,
};

export interface SnakesEvent {
  code: 'start' | 'move' | 'ladder' | 'snake' | 'win';
  actor?: 'A' | 'B';
  die?: number;
  from?: number;
  to?: number;
}

export interface SnakesState {
  positions: { A: number; B: number };
  turn: 'A' | 'B';
  lastDie: number | null;
  winner: 'A' | 'B' | null;
  event: SnakesEvent;
  eventLog: string;
}

export function createInitialSnakesState(): SnakesState {
  return {
    positions: { A: 1, B: 1 },
    turn: 'A',
    lastDie: null,
    winner: null,
    event: { code: 'start' },
    eventLog: 'First to tile 64 wins.',
  };
}

export function applySnakesRoll(
  state: SnakesState,
  die: number,
  nameA: string,
  nameB: string
): SnakesState {
  if (state.winner) return state;
  const actor = state.turn;
  const other: 'A' | 'B' = actor === 'A' ? 'B' : 'A';
  const actorName = actor === 'A' ? nameA : nameB;
  const cur = state.positions[actor];

  let next = Math.min(SNAKES_FINAL_TILE, cur + die);
  let event: SnakesEvent = { code: 'move', actor, die, to: next };
  let eventLog = `${actorName} rolled ${die} → ${next}`;

  if (LADDERS[next]) {
    const target = LADDERS[next];
    event = { code: 'ladder', actor, die, from: next, to: target };
    eventLog = `${actorName} rolled ${die}, climbed ladder ${next} → ${target}!`;
    next = target;
  } else if (SNAKES[next]) {
    const target = SNAKES[next];
    event = { code: 'snake', actor, die, from: next, to: target };
    eventLog = `${actorName} rolled ${die}, slid down snake ${next} → ${target}.`;
    next = target;
  }

  const winner = next >= SNAKES_FINAL_TILE ? actor : null;
  if (winner) {
    event = { code: 'win', actor };
    eventLog = `${actorName} reached 64 and wins!`;
  }

  return {
    positions: { ...state.positions, [actor]: next },
    turn: winner ? actor : other,
    lastDie: die,
    winner,
    event,
    eventLog,
  };
}

export function getSnakesTileCenter(tile: number): { x: number; y: number } {
  const clamped = Math.max(1, Math.min(SNAKES_FINAL_TILE, tile));
  const zero = clamped - 1;
  const rowFromBottom = Math.floor(zero / SNAKES_BOARD_SIZE);
  const colInRow = zero % SNAKES_BOARD_SIZE;
  const col = rowFromBottom % 2 === 0 ? colInRow : SNAKES_BOARD_SIZE - 1 - colInRow;
  const rowFromTop = SNAKES_BOARD_SIZE - 1 - rowFromBottom;
  const cell = 100 / SNAKES_BOARD_SIZE;
  return {
    x: col * cell + cell / 2,
    y: rowFromTop * cell + cell / 2,
  };
}

export function buildSnakesTileOrder(): number[] {
  const tiles: number[] = [];
  for (let rowFromTop = 0; rowFromTop < SNAKES_BOARD_SIZE; rowFromTop += 1) {
    const rowFromBottom = SNAKES_BOARD_SIZE - 1 - rowFromTop;
    for (let col = 0; col < SNAKES_BOARD_SIZE; col += 1) {
      const colInRow = rowFromBottom % 2 === 0 ? col : SNAKES_BOARD_SIZE - 1 - col;
      tiles.push(rowFromBottom * SNAKES_BOARD_SIZE + colInRow + 1);
    }
  }
  return tiles;
}
