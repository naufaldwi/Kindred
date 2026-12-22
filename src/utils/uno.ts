// Pure rules for Couple UNO (2-player or vs Bot)

export type UnoColor = 'red' | 'yellow' | 'green' | 'blue';
export type UnoCardColor = UnoColor | 'wild';
export type UnoValue =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: string;
  color: UnoCardColor;
  value: UnoValue;
}

export interface UnoEvent {
  code: 'start' | 'play' | 'skip' | 'draw2' | 'wild4' | 'draw' | 'pass' | 'uno' | 'win';
  actor?: 'A' | 'B';
  cardValue?: UnoValue;
  color?: UnoColor;
}

export interface UnoState {
  deck: UnoCard[];
  discard: UnoCard[];
  hands: { A: UnoCard[]; B: UnoCard[] };
  activeColor: UnoColor;
  turn: 'A' | 'B';
  drawnThisTurn: boolean;
  winner: 'A' | 'B' | null;
  lastEvent: UnoEvent;
}

export const UNO_COLORS: readonly UnoColor[] = ['red', 'yellow', 'green', 'blue'];

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildUnoDeck(rng: () => number = Math.random): UnoCard[] {
  const cards: UnoCard[] = [];
  let seq = 0;
  const push = (color: UnoCardColor, value: UnoValue) => {
    seq += 1;
    cards.push({ id: `u-${seq}`, color, value });
  };

  UNO_COLORS.forEach((color) => {
    push(color, '0');
    (['1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'reverse', 'draw2'] as UnoValue[]).forEach((v) => {
      push(color, v);
      push(color, v);
    });
  });

  for (let i = 0; i < 4; i += 1) {
    push('wild', 'wild');
    push('wild', 'wild4');
  }

  return shuffle(cards, rng);
}

export function canPlayUnoCard(card: UnoCard, top: UnoCard, activeColor: UnoColor): boolean {
  if (card.color === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === top.value) return true;
  return false;
}

function drawFromDeck(
  deck: UnoCard[],
  discard: UnoCard[],
  count: number,
  rng: () => number
): { drawn: UnoCard[]; deck: UnoCard[]; discard: UnoCard[] } {
  let d = [...deck];
  let disc = [...discard];
  const drawn: UnoCard[] = [];
  for (let i = 0; i < count; i += 1) {
    if (d.length === 0) {
      if (disc.length <= 1) break;
      const top = disc[disc.length - 1];
      d = shuffle(disc.slice(0, -1), rng);
      disc = [top];
    }
    const card = d.pop();
    if (card) drawn.push(card);
  }
  return { drawn, deck: d, discard: disc };
}

export function createInitialUnoState(rng: () => number = Math.random): UnoState {
  const deck = buildUnoDeck(rng);
  const handA: UnoCard[] = [];
  const handB: UnoCard[] = [];
  for (let i = 0; i < 7; i += 1) {
    const a = deck.pop();
    const b = deck.pop();
    if (a) handA.push(a);
    if (b) handB.push(b);
  }

  // Flip first non-wild card to start discard pile
  let startCardIdx = deck.length - 1;
  while (startCardIdx >= 0 && deck[startCardIdx].color === 'wild') {
    startCardIdx -= 1;
  }
  const startCard = startCardIdx >= 0 ? deck.splice(startCardIdx, 1)[0] : deck.pop()!;
  const activeColor: UnoColor = startCard.color === 'wild' ? 'red' : startCard.color;

  return {
    deck,
    discard: [startCard],
    hands: { A: handA, B: handB },
    activeColor,
    turn: 'A',
    drawnThisTurn: false,
    winner: null,
    lastEvent: { code: 'start', cardValue: startCard.value, color: activeColor },
  };
}

export function applyUnoPlay(
  state: UnoState,
  cardId: string,
  chosenColor?: UnoColor,
  rng: () => number = Math.random
): UnoState {
  if (state.winner) return state;
  const actor = state.turn;
  const other: 'A' | 'B' = actor === 'A' ? 'B' : 'A';
  const hand = state.hands[actor];
  const cardIdx = hand.findIndex((c) => c.id === cardId);
  if (cardIdx < 0) return state;

  const card = hand[cardIdx];
  const top = state.discard[state.discard.length - 1];
  if (!canPlayUnoCard(card, top, state.activeColor)) return state;

  const nextActorHand = hand.filter((c) => c.id !== cardId);
  let nextDeck = state.deck;
  let nextDiscard = [...state.discard, card];
  let nextOtherHand = [...state.hands[other]];
  const nextActiveColor: UnoColor =
    card.color === 'wild' ? (chosenColor || 'red') : card.color;

  if (nextActorHand.length === 0) {
    return {
      ...state,
      deck: nextDeck,
      discard: nextDiscard,
      hands: {
        A: actor === 'A' ? nextActorHand : nextOtherHand,
        B: actor === 'B' ? nextActorHand : nextOtherHand,
      },
      activeColor: nextActiveColor,
      drawnThisTurn: false,
      winner: actor,
      lastEvent: { code: 'win', actor, cardValue: card.value, color: nextActiveColor },
    };
  }

  let nextTurn: 'A' | 'B' = other;
  let event: UnoEvent = { code: 'play', actor, cardValue: card.value, color: nextActiveColor };

  // In 2-player UNO, Skip and Reverse both keep the turn with the actor
  if (card.value === 'skip' || card.value === 'reverse') {
    nextTurn = actor;
    event = { code: 'skip', actor, cardValue: card.value, color: nextActiveColor };
  } else if (card.value === 'draw2') {
    const res = drawFromDeck(nextDeck, nextDiscard, 2, rng);
    nextDeck = res.deck;
    nextDiscard = res.discard;
    nextOtherHand = [...nextOtherHand, ...res.drawn];
    nextTurn = actor;
    event = { code: 'draw2', actor, cardValue: 'draw2', color: nextActiveColor };
  } else if (card.value === 'wild4') {
    const res = drawFromDeck(nextDeck, nextDiscard, 4, rng);
    nextDeck = res.deck;
    nextDiscard = res.discard;
    nextOtherHand = [...nextOtherHand, ...res.drawn];
    nextTurn = actor;
    event = { code: 'wild4', actor, cardValue: 'wild4', color: nextActiveColor };
  } else if (nextActorHand.length === 1) {
    event = { code: 'uno', actor, cardValue: card.value, color: nextActiveColor };
  }

  return {
    ...state,
    deck: nextDeck,
    discard: nextDiscard,
    hands: {
      A: actor === 'A' ? nextActorHand : nextOtherHand,
      B: actor === 'B' ? nextActorHand : nextOtherHand,
    },
    activeColor: nextActiveColor,
    turn: nextTurn,
    drawnThisTurn: false,
    lastEvent: event,
  };
}

export function applyUnoDraw(state: UnoState, rng: () => number = Math.random): UnoState {
  if (state.winner || state.drawnThisTurn) return state;
  const actor = state.turn;
  const res = drawFromDeck(state.deck, state.discard, 1, rng);
  return {
    ...state,
    deck: res.deck,
    discard: res.discard,
    hands: {
      ...state.hands,
      [actor]: [...state.hands[actor], ...res.drawn],
    },
    drawnThisTurn: true,
    lastEvent: { code: 'draw', actor },
  };
}

export function applyUnoPass(state: UnoState): UnoState {
  if (state.winner || !state.drawnThisTurn) return state;
  const actor = state.turn;
  return {
    ...state,
    turn: actor === 'A' ? 'B' : 'A',
    drawnThisTurn: false,
    lastEvent: { code: 'pass', actor },
  };
}

export function chooseUnoBotColor(hand: UnoCard[]): UnoColor {
  const counts: Record<UnoColor, number> = { red: 0, yellow: 0, green: 0, blue: 0 };
  hand.forEach((c) => {
    if (c.color !== 'wild') counts[c.color] += 1;
  });
  return UNO_COLORS.reduce((best, c) => (counts[c] > counts[best] ? c : best), 'red');
}

export function chooseUnoBotCard(state: UnoState): UnoCard | null {
  const top = state.discard[state.discard.length - 1];
  const playable = state.hands.B.filter((c) => canPlayUnoCard(c, top, state.activeColor));
  if (playable.length === 0) return null;
  // Prefer action cards, then matching color, then wilds last
  const scored = [...playable].sort((a, b) => {
    const score = (c: UnoCard) => {
      if (c.value === 'draw2' || c.value === 'skip' || c.value === 'reverse') return 3;
      if (c.color !== 'wild') return 2;
      if (c.value === 'wild') return 1;
      return 0;
    };
    return score(b) - score(a);
  });
  return scored[0];
}
