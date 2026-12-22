import { useEffect, useState } from 'react';
import { Dice5, Heart, RotateCcw, Star } from 'lucide-react';
import type { CoupleRoom } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  applyMonopolyRoll,
  applySnakesRoll,
  buildSnakesTileOrder,
  computeMonopolyNetWorth,
  createInitialMonopolyState,
  createInitialSnakesState,
  getMonopolyGridCoords,
  getMonopolyOwnedCount,
  getSnakesTileCenter,
  LADDERS,
  MONOPOLY_MAX_ROUNDS,
  MONOPOLY_SPACES,
  MONOPOLY_WIN_PROPERTIES,
  resolveMonopolyBuy,
  SNAKES,
  type MonopolyState,
  type SnakesState,
} from '../utils/boardGames';
import { playChime, playTone, playWin } from '../utils/sound';

interface BoardGameProps {
  room: CoupleRoom;
  t: TranslationDict;
  soundOn: boolean;
  onWin: (gameId: 'monopoly' | 'snakes', winner: 'A' | 'B') => void;
}

export function MonopolyGame({ room, t, soundOn, onWin }: BoardGameProps) {
  const [state, setState] = useState<MonopolyState>(() => createInitialMonopolyState());
  const [vsBot, setVsBot] = useState(true);

  const nameA = room.partnerAName || 'A';
  const nameB = vsBot ? t.botName : (room.partnerBName || 'B');
  const getName = (p: 'A' | 'B') => (p === 'A' ? nameA : nameB);
  const spaceLabel = (key: string) => t.monopolySpace[key] || key;

  const actorName = getName(state.turn);
  const pendingSpace = state.pendingBuyIndex !== null ? MONOPOLY_SPACES[state.pendingBuyIndex] : null;
  const ownedA = getMonopolyOwnedCount(state.owners, 'A');
  const ownedB = getMonopolyOwnedCount(state.owners, 'B');
  const nwA = computeMonopolyNetWorth(state, 'A');
  const nwB = computeMonopolyNetWorth(state, 'B');

  const renderEventText = () => {
    const ev = state.event;
    const actor = ev.actor ? getName(ev.actor) : '';
    const other = ev.other ? getName(ev.other) : '';
    const space = ev.spaceKey ? spaceLabel(ev.spaceKey) : '';
    switch (ev.code) {
      case 'start':
        return t.monopolyStartMsg;
      case 'buyOffer':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}. ${t.monopolyBuyOffer} $${ev.amount}.`;
      case 'cantAfford':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}. ${t.monopolyCantAfford}.`;
      case 'paidRent':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}. ${actor} ${t.monopolyPaidRent} ${other} ($${ev.amount}).`;
      case 'ownSpot':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}. ${t.monopolyOwnSpot}`;
      case 'paidTax':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}. ${actor} ${t.monopolyPaidTax} $${ev.amount}.`;
      case 'chance':
        return `${actor} → ${space}. ${ev.cardKey ? (t.monopolyCard[ev.cardKey] || '') : ''}`;
      case 'rest':
        return `${actor} ${t.monopolyRolled} ${ev.diceSum} → ${space}.`;
      case 'bought':
        return `${actor} ${t.monopolyBought} ${space} ($${ev.amount}).`;
      case 'passed':
        return `${actor} ${t.monopolyPassed} ${space}.`;
      case 'winBankrupt':
        return `${other} ${t.monopolyWinBankrupt} ${actor}!`;
      case 'winMajority':
        return `${actor} ${t.monopolyWinMajority}`;
      case 'winNetWorth':
        return `${t.monopolyWinNetWorth} ${actor} ($${ev.amount})!`;
    }
  };

  const finishIfWinner = (next: MonopolyState) => {
    if (next.winner && !state.winner) {
      playWin(soundOn);
      onWin('monopoly', next.winner);
    }
  };

  const handleRoll = () => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    playTone(440, 80, 'triangle', 0.05, soundOn);
    const next = applyMonopolyRoll(state, d1, d2, nameA, nameB);
    setState(next);
    finishIfWinner(next);
  };

  const handleBuyDecision = (buy: boolean) => {
    if (buy) playChime(soundOn);
    const next = resolveMonopolyBuy(state, buy, nameA, nameB);
    setState(next);
    finishIfWinner(next);
  };

  useEffect(() => {
    if (!vsBot || state.turn !== 'B' || state.winner) return;
    const timer = window.setTimeout(() => {
      if (state.pendingBuyIndex !== null) {
        const space = MONOPOLY_SPACES[state.pendingBuyIndex];
        handleBuyDecision(state.players.B.cash >= space.price + 40);
      } else {
        handleRoll();
      }
    }, 550);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsBot, state.turn, state.pendingBuyIndex, state.winner, state.round]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setVsBot(false);
              setState(createInitialMonopolyState());
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${!vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.twoPlayers}
          </button>
          <button
            type="button"
            onClick={() => {
              setVsBot(true);
              setState(createInitialMonopolyState());
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.vsBot}
          </button>
        </div>

        <div className="font-mono text-xs text-[#5c5b57] tabular-nums">
          {t.roundLabel} {Math.min(state.round, MONOPOLY_MAX_ROUNDS)} / {MONOPOLY_MAX_ROUNDS}
        </div>
      </div>

      {/* Compact player stats bar */}
      <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#fff1f2] text-[#881337]">
          <span className="inline-flex items-center gap-1 font-medium font-sans">
            <Heart className="w-3.5 h-3.5 fill-[#be123c] text-[#be123c]" />
            {nameA}
          </span>
          <span>
            ${state.players.A.cash} · {ownedA}/{MONOPOLY_WIN_PROPERTIES} · {t.netWorthLabel} ${nwA}
          </span>
        </div>
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#f7f7f5] text-[#1c1c1a]">
          <span className="inline-flex items-center gap-1 font-medium font-sans">
            <Star className="w-3.5 h-3.5 fill-[#1c1c1a]" />
            {nameB}
          </span>
          <span>
            ${state.players.B.cash} · {ownedB}/{MONOPOLY_WIN_PROPERTIES} · {t.netWorthLabel} ${nwB}
          </span>
        </div>
      </div>

      {/* 5x5 Perimeter Board */}
      <div className="relative max-w-[460px] mx-auto grid grid-cols-5 grid-rows-5 gap-1.5" data-testid="monopoly-board">
        {MONOPOLY_SPACES.map((sp) => {
          const { row, col } = getMonopolyGridCoords(sp.index);
          const owner = state.owners[sp.index];
          const hasA = state.players.A.position === sp.index;
          const hasB = state.players.B.position === sp.index;
          return (
            <div
              key={sp.index}
              style={{ gridRowStart: row + 1, gridColumnStart: col + 1 }}
              className="relative aspect-square rounded-lg border border-[#e4e3dd] bg-[#f7f7f5] p-1 flex flex-col justify-between overflow-hidden"
            >
              <div
                className="h-1.5 w-full rounded-sm"
                style={{ backgroundColor: owner === 'A' ? '#be123c' : owner === 'B' ? '#1c1c1a' : sp.color }}
              />
              <div className="text-[9px] sm:text-[10px] font-medium text-[#1c1c1a] leading-tight text-center">
                {spaceLabel(sp.key)}
              </div>
              <div className="flex items-center justify-between text-[9px] font-mono text-[#5c5b57] tabular-nums min-h-[14px]">
                <span>{sp.price > 0 ? `$${sp.price}` : ''}</span>
                <span className="flex items-center gap-0.5">
                  {hasA && <Heart className="w-3 h-3 text-[#be123c] fill-[#be123c]" />}
                  {hasB && <Star className="w-3 h-3 text-[#1c1c1a] fill-[#1c1c1a]" />}
                </span>
              </div>
            </div>
          );
        })}

        {/* Center Console */}
        <div
          style={{ gridRow: '2 / 5', gridColumn: '2 / 5' }}
          className="bg-white border border-[#e4e3dd] rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2"
        >
          <div className="text-xs text-[#5c5b57]">
            {state.winner ? `${getName(state.winner)} ${t.winsLabel}!` : `${t.turnLabel}: ${actorName}`}
          </div>
          <p className="text-xs font-medium text-[#1c1c1a] leading-snug max-w-[26ch]">
            {renderEventText()}
          </p>
          {state.lastDice && (
            <div className="font-mono text-xs text-[#5c5b57] tabular-nums">
              {state.lastDice[0]} + {state.lastDice[1]} = {state.lastDice[0] + state.lastDice[1]}
            </div>
          )}

          {pendingSpace && (!vsBot || state.turn === 'A') ? (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleBuyDecision(true)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer"
              >
                {t.buyProperty} ${pendingSpace.price}
              </button>
              <button
                type="button"
                onClick={() => handleBuyDecision(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer"
              >
                {t.skipBuy}
              </button>
            </div>
          ) : state.winner ? (
            <button
              type="button"
              onClick={() => setState(createInitialMonopolyState())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.newGame}
            </button>
          ) : (
            <button
              type="button"
              disabled={vsBot && state.turn === 'B'}
              onClick={handleRoll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-50 cursor-pointer"
            >
              <Dice5 className="w-4 h-4" />
              {t.rollDice}
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setState(createInitialMonopolyState())}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.newGame}
        </button>
      </div>
    </div>
  );
}

const SNAKES_TILE_ORDER = buildSnakesTileOrder();

export function SnakesAndLaddersGame({ room, t, soundOn, onWin }: BoardGameProps) {
  const [state, setState] = useState<SnakesState>(() => createInitialSnakesState());
  const [vsBot, setVsBot] = useState(true);

  const nameA = room.partnerAName || 'A';
  const nameB = vsBot ? t.botName : (room.partnerBName || 'B');
  const getName = (p: 'A' | 'B') => (p === 'A' ? nameA : nameB);
  const actorName = getName(state.turn);

  const renderEventText = () => {
    const ev = state.event;
    const actor = ev.actor ? getName(ev.actor) : '';
    switch (ev.code) {
      case 'start':
        return t.snakesStartMsg;
      case 'move':
        return `${actor} ${t.snakesRolled} ${ev.die} → #${ev.to}`;
      case 'ladder':
        return `${actor} ${t.snakesRolled} ${ev.die}, ${t.snakesLadder} ${ev.from} → #${ev.to}!`;
      case 'snake':
        return `${actor} ${t.snakesRolled} ${ev.die}, ${t.snakesSnake} ${ev.from} → #${ev.to}.`;
      case 'win':
        return `${actor} ${t.snakesWin}`;
    }
  };

  const handleRoll = () => {
    const die = Math.floor(Math.random() * 6) + 1;
    playTone(die * 65 + 220, 85, 'sine', 0.05, soundOn);
    const next = applySnakesRoll(state, die, nameA, nameB);
    setState(next);
    if (next.winner) {
      playWin(soundOn);
      onWin('snakes', next.winner);
    }
  };

  useEffect(() => {
    if (!vsBot || state.turn !== 'B' || state.winner) return;
    const timer = window.setTimeout(() => handleRoll(), 550);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsBot, state.turn, state.winner]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setVsBot(false);
              setState(createInitialSnakesState());
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${!vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.twoPlayers}
          </button>
          <button
            type="button"
            onClick={() => {
              setVsBot(true);
              setState(createInitialSnakesState());
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${vsBot ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'}`}
          >
            {t.vsBot}
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#be123c] font-medium">
            <Heart className="w-3.5 h-3.5 fill-[#be123c]" />
            {nameA}: #{state.positions.A}
          </span>
          <span className="inline-flex items-center gap-1 text-[#1c1c1a] font-medium">
            <Star className="w-3.5 h-3.5 fill-[#1c1c1a]" />
            {nameB}: #{state.positions.B}
          </span>
        </div>
      </div>

      {/* 8x8 Board */}
      <div className="relative max-w-[460px] mx-auto aspect-square rounded-xl border border-[#e4e3dd] overflow-hidden bg-white" data-testid="snakes-board">
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
          {SNAKES_TILE_ORDER.map((tile) => {
            const rowIdx = Math.floor((tile - 1) / 8);
            const isAlt = (rowIdx + tile) % 2 === 0;
            const hasA = state.positions.A === tile;
            const hasB = state.positions.B === tile;
            return (
              <div
                key={tile}
                className={`relative border-[0.5px] border-[#ecebe6] p-1 flex flex-col justify-between ${
                  tile === 64 ? 'bg-[#fff1f2]' : isAlt ? 'bg-[#f7f7f5]' : 'bg-white'
                }`}
              >
                <span className="font-mono text-[9px] sm:text-[10px] text-[#7a7871] tabular-nums leading-none">
                  {tile}
                </span>
                <div className="flex items-center justify-center gap-0.5 z-10 min-h-[16px]">
                  {hasA && <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#be123c] fill-[#be123c] drop-shadow-xs" />}
                  {hasB && <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1c1c1a] fill-[#1c1c1a] drop-shadow-xs" />}
                </div>
              </div>
            );
          })}
        </div>

        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          {Object.entries(LADDERS).map(([fromStr, to]) => {
            const a = getSnakesTileCenter(Number(fromStr));
            const b = getSnakesTileCenter(to);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = (-dy / len) * 1.4;
            const ny = (dx / len) * 1.4;
            const steps = Math.max(3, Math.floor(len / 8));
            return (
              <g key={`lad-${fromStr}`} stroke="#3f6212" strokeWidth="0.7" strokeOpacity="0.65" fill="none">
                <line x1={a.x + nx} y1={a.y + ny} x2={b.x + nx} y2={b.y + ny} />
                <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} />
                {Array.from({ length: steps - 1 }, (_, i) => {
                  const r = (i + 1) / steps;
                  const rx = a.x + dx * r;
                  const ry = a.y + dy * r;
                  return <line key={i} x1={rx + nx} y1={ry + ny} x2={rx - nx} y2={ry - ny} />;
                })}
              </g>
            );
          })}

          {Object.entries(SNAKES).map(([fromStr, to]) => {
            const a = getSnakesTileCenter(Number(fromStr));
            const b = getSnakesTileCenter(to);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const cx1 = mx + 8;
            const cy1 = (a.y + my) / 2;
            const cx2 = mx - 8;
            const cy2 = (my + b.y) / 2;
            return (
              <g key={`snk-${fromStr}`} fill="none">
                <path
                  d={`M ${a.x} ${a.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`}
                  stroke="#be123c"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeOpacity="0.58"
                />
                <circle cx={a.x} cy={a.y} r="1.4" fill="#be123c" fillOpacity="0.75" />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs sm:text-sm text-[#1c1c1a]">
          <span className="font-medium">
            {state.winner ? `${getName(state.winner)} ${t.winsLabel}!` : `${t.turnLabel}: ${actorName}`}
          </span>
          <span className="text-[#5c5b57] ml-2">{renderEventText()}</span>
        </div>

        <div className="flex items-center gap-2">
          {state.winner ? (
            <button
              type="button"
              onClick={() => setState(createInitialSnakesState())}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.newGame}
            </button>
          ) : (
            <button
              type="button"
              disabled={vsBot && state.turn === 'B'}
              onClick={handleRoll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-50 cursor-pointer"
            >
              <Dice5 className="w-4 h-4" />
              {t.rollDice}
            </button>
          )}
          <button
            type="button"
            onClick={() => setState(createInitialSnakesState())}
            aria-label={t.newGame}
            className="p-2 text-[#5c5b57] hover:text-[#1c1c1a] border border-[#e4e3dd] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
