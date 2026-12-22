import { useEffect, useState } from 'react';
import { Eye, Layers, RotateCcw } from 'lucide-react';
import type { CoupleRoom } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  applyUnoDraw,
  applyUnoPass,
  applyUnoPlay,
  canPlayUnoCard,
  chooseUnoBotCard,
  chooseUnoBotColor,
  createInitialUnoState,
  UNO_COLORS,
  type UnoCard,
  type UnoColor,
  type UnoState,
} from '../utils/uno';
import { playChime, playTone, playWin } from '../utils/sound';

interface UnoGameProps {
  room: CoupleRoom;
  t: TranslationDict;
  soundOn: boolean;
  onWin: (winner: 'A' | 'B') => void;
}

const COLOR_STYLES: Record<UnoColor | 'wild', string> = {
  red: 'bg-[#be123c] border-[#9f1239] text-white',
  yellow: 'bg-[#ca8a04] border-[#a16207] text-white',
  green: 'bg-[#3f6212] border-[#365314] text-white',
  blue: 'bg-[#0369a1] border-[#075985] text-white',
  wild: 'bg-[#1c1c1a] border-[#1c1c1a] text-white',
};

function formatCardValue(value: UnoCard['value']): string {
  switch (value) {
    case 'skip': return '⊘';
    case 'reverse': return '⇄';
    case 'draw2': return '+2';
    case 'wild': return '★';
    case 'wild4': return '+4';
    default: return value;
  }
}

export function UnoGame({ room, t, soundOn, onWin }: UnoGameProps) {
  const [state, setState] = useState<UnoState>(() => createInitialUnoState());
  const [vsBot, setVsBot] = useState(true);
  const [veilActive, setVeilActive] = useState(false);
  const [pendingWildCardId, setPendingWildCardId] = useState<string | null>(null);

  const nameA = room.partnerAName || 'A';
  const nameB = vsBot ? t.botName : (room.partnerBName || 'B');
  const getName = (p: 'A' | 'B') => (p === 'A' ? nameA : nameB);
  const colorLabel = (c: UnoColor) => {
    switch (c) {
      case 'red': return t.unoColorRed;
      case 'yellow': return t.unoColorYellow;
      case 'green': return t.unoColorGreen;
      case 'blue': return t.unoColorBlue;
    }
  };

  const renderEventText = () => {
    const ev = state.lastEvent;
    const actorName = ev.actor ? getName(ev.actor) : '';
    switch (ev.code) {
      case 'start':
        return t.unoStartMsg;
      case 'play':
        return `${actorName} ${t.unoPlayed} ${ev.color ? colorLabel(ev.color) : ''} ${ev.cardValue ? formatCardValue(ev.cardValue) : ''}`;
      case 'skip':
        return `${actorName} ${t.unoSkipped}`;
      case 'draw2':
        return `${actorName} ${t.unoDrew2}`;
      case 'wild4':
        return `${actorName} ${t.unoDrew4}`;
      case 'draw':
        return `${actorName} ${t.unoDrew}`;
      case 'pass':
        return `${actorName} ${t.unoPassed}`;
      case 'uno':
        return `${actorName}: ${t.unoShout}`;
      case 'win':
        return `${actorName} ${t.unoWins}`;
    }
  };

  const applyAndCheck = (next: UnoState, prevTurn: 'A' | 'B') => {
    setState(next);
    if (next.winner) {
      playWin(soundOn);
      onWin(next.winner);
      setVeilActive(false);
    } else if (!vsBot && next.turn !== prevTurn) {
      setVeilActive(true);
    }
  };

  const handlePlayCard = (card: UnoCard) => {
    if (state.winner || (vsBot && state.turn === 'B') || veilActive) return;
    const top = state.discard[state.discard.length - 1];
    if (!canPlayUnoCard(card, top, state.activeColor)) return;
    if (card.color === 'wild') {
      setPendingWildCardId(card.id);
      return;
    }
    playTone(523, 75, 'triangle', 0.05, soundOn);
    const next = applyUnoPlay(state, card.id);
    applyAndCheck(next, state.turn);
  };

  const handleChooseWildColor = (color: UnoColor) => {
    if (!pendingWildCardId) return;
    playChime(soundOn);
    const next = applyUnoPlay(state, pendingWildCardId, color);
    setPendingWildCardId(null);
    applyAndCheck(next, state.turn);
  };

  const handleDraw = () => {
    if (state.winner || state.drawnThisTurn || (vsBot && state.turn === 'B') || veilActive) return;
    playTone(330, 70, 'sine', 0.04, soundOn);
    setState(applyUnoDraw(state));
  };

  const handlePass = () => {
    if (state.winner || !state.drawnThisTurn || (vsBot && state.turn === 'B') || veilActive) return;
    const next = applyUnoPass(state);
    applyAndCheck(next, state.turn);
  };

  // Bot turn automation
  useEffect(() => {
    if (!vsBot || state.turn !== 'B' || state.winner) return;
    const timer = window.setTimeout(() => {
      const choice = chooseUnoBotCard(state);
      if (choice) {
        const chosenColor = choice.color === 'wild' ? chooseUnoBotColor(state.hands.B) : undefined;
        const next = applyUnoPlay(state, choice.id, chosenColor);
        playTone(400, 75, 'triangle', 0.04, soundOn);
        setState(next);
        if (next.winner) {
          playWin(soundOn);
          onWin(next.winner);
        }
      } else if (!state.drawnThisTurn) {
        setState(applyUnoDraw(state));
      } else {
        setState(applyUnoPass(state));
      }
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsBot, state]);

  const handleReset = (nextVsBot = vsBot) => {
    setVsBot(nextVsBot);
    setPendingWildCardId(null);
    setVeilActive(false);
    setState(createInitialUnoState());
  };

  const topCard = state.discard[state.discard.length - 1];
  const visibleHand = vsBot ? state.hands.A : state.hands[state.turn];
  const isMyTurn = !state.winner && (!vsBot || state.turn === 'A');

  return (
    <div className="space-y-6" data-testid="uno-game">
      {/* Mode + Hand counts */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
          <button
            type="button"
            onClick={() => handleReset(false)}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${!vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.twoPlayers}
          </button>
          <button
            type="button"
            onClick={() => handleReset(true)}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.vsBot}
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-[#be123c] font-medium">
            {nameA}: {state.hands.A.length} {t.unoCardsLeft}
            {state.hands.A.length === 1 && !state.winner ? ` · ${t.unoShout}` : ''}
          </span>
          <span className="text-[#1c1c1a] font-medium">
            {nameB}: {state.hands.B.length} {t.unoCardsLeft}
            {state.hands.B.length === 1 && !state.winner ? ` · ${t.unoShout}` : ''}
          </span>
        </div>
      </div>

      {/* Table Center: Draw Pile + Top Discard */}
      <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-2xl p-6 flex flex-col items-center gap-4">
        <div className="text-xs font-medium text-[#5c5b57] text-center">
          <span className="text-[#1c1c1a]">
            {state.winner ? `${getName(state.winner)} ${t.winsLabel}!` : `${t.turnLabel}: ${getName(state.turn)}`}
          </span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>{renderEventText()}</span>
        </div>

        <div className="flex items-center justify-center gap-6">
          {/* Draw deck */}
          <button
            type="button"
            disabled={!isMyTurn || state.drawnThisTurn || veilActive}
            onClick={handleDraw}
            className="w-20 h-28 rounded-xl bg-[#1c1c1a] border-2 border-[#33332f] text-white flex flex-col items-center justify-center gap-1 shadow-sm hover:-translate-y-0.5 transition-transform disabled:opacity-50 cursor-pointer"
          >
            <Layers className="w-5 h-5" />
            <span className="text-[10px] font-medium">{t.unoDrawCard}</span>
            <span className="font-mono text-[10px] opacity-70 tabular-nums">{state.deck.length}</span>
          </button>

          {/* Top Discard */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-20 h-28 rounded-xl border-2 flex items-center justify-center font-display text-3xl font-semibold shadow-sm ${
                COLOR_STYLES[topCard.color === 'wild' ? state.activeColor : topCard.color]
              }`}
            >
              {formatCardValue(topCard.value)}
            </div>
            <span className="text-[11px] font-medium text-[#5c5b57]">{colorLabel(state.activeColor)}</span>
          </div>
        </div>

        {pendingWildCardId && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="text-xs font-medium text-[#1c1c1a] mr-1">{t.unoChooseColor}:</span>
            {UNO_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleChooseWildColor(c)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${COLOR_STYLES[c]}`}
              >
                {colorLabel(c)}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {state.drawnThisTurn && isMyTurn && !veilActive && (
            <button
              type="button"
              onClick={handlePass}
              className="px-4 py-1.5 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#eae9e3] cursor-pointer"
            >
              {t.unoPassTurn}
            </button>
          )}
          <button
            type="button"
            onClick={() => handleReset(vsBot)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.newGame}
          </button>
        </div>
      </div>

      {/* Player Hand (or pass-device veil in 2-player mode) */}
      {veilActive ? (
        <div className="bg-white border border-[#e4e3dd] rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#1c1c1a]">
            {t.unoPassDevice} {getName(state.turn)}
          </p>
          <button
            type="button"
            onClick={() => setVeilActive(false)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            {t.unoRevealHand}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2.5">
          {visibleHand.map((card) => {
            const playable = isMyTurn && !pendingWildCardId && canPlayUnoCard(card, topCard, state.activeColor);
            return (
              <button
                key={card.id}
                type="button"
                disabled={!playable}
                onClick={() => handlePlayCard(card)}
                className={`w-16 h-24 sm:w-[70px] sm:h-[100px] rounded-xl border-2 flex items-center justify-center font-display text-2xl font-semibold transition-transform ${
                  COLOR_STYLES[card.color]
                } ${playable ? 'hover:-translate-y-1.5 cursor-pointer shadow-sm' : 'opacity-45 cursor-not-allowed'}`}
              >
                {formatCardValue(card.value)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
