import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  mapSeatWinnerToRoomOutcome,
  resolveGamePlayers,
  type GamePlayMode,
} from '../utils/duoGames';
import { playChime, playTone, playWin } from '../utils/sound';
import { OnlineGameLobby, useOnlineGameSession } from './OnlineGameLobby';

interface UnoGameProps {
  room: CoupleRoom;
  myRole: 'a' | 'b';
  userId: string | null;
  isDemo: boolean;
  t: TranslationDict;
  soundOn: boolean;
  onRecordOutcome: (outcome: 'a' | 'b' | 'draw' | 'bot') => void;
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

export function UnoGame({
  room,
  myRole,
  userId,
  isDemo,
  t,
  soundOn,
  onRecordOutcome,
}: UnoGameProps) {
  const [mode, setMode] = useState<GamePlayMode>('online');
  const [localState, setLocalState] = useState<UnoState>(() => createInitialUnoState());
  const [localRound, setLocalRound] = useState(1);
  const [veilActive, setVeilActive] = useState(false);
  const [pendingWildCardId, setPendingWildCardId] = useState<string | null>(null);
  const recordedKeyRef = useRef<string>('');
  const soundPlayedKeyRef = useRef<string>('');

  const myDisplayName =
    myRole === 'a'
      ? room.partnerAName || 'A'
      : room.partnerBName || t.waitingForPartner;

  const online = useOnlineGameSession<UnoState>({
    gameId: 'uno',
    active: mode === 'online',
    userId,
    myName: myDisplayName,
    myRole,
    isDemo,
    t,
  });

  const activeState: UnoState =
    mode === 'online' && online.session ? online.session.state : localState;

  const { seatAName, seatBName } = resolveGamePlayers({
    room,
    myRole,
    mode,
    botName: t.botName,
    waitingLabel: t.waitingForPartner,
    onlineHostName: online.session?.hostName,
    onlineGuestName: online.session?.guestName,
  });

  const getName = (p: 'A' | 'B') => (p === 'A' ? seatAName : seatBName);

  const colorLabel = (c: UnoColor) => {
    switch (c) {
      case 'red': return t.unoColorRed;
      case 'yellow': return t.unoColorYellow;
      case 'green': return t.unoColorGreen;
      case 'blue': return t.unoColorBlue;
    }
  };

  const renderEventText = () => {
    const ev = activeState.lastEvent;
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

  // Record finished games strictly once (and in online mode, only the host writes room score)
  useEffect(() => {
    if (!activeState.winner) return;
    const key =
      mode === 'online'
        ? online.session
          ? `online:${online.session.code}:${online.session.moveNonce}`
          : ''
        : `local:${mode}:${localRound}`;
    if (!key) return;

    if (soundPlayedKeyRef.current !== key) {
      soundPlayedKeyRef.current = key;
      playWin(soundOn);
    }

    if (recordedKeyRef.current === key) return;
    if (mode === 'online' && online.mySeat !== 'A') return;

    recordedKeyRef.current = key;
    const outcome = mapSeatWinnerToRoomOutcome({
      seatWinner: activeState.winner,
      mode,
      myRole,
      hostRole: online.session?.hostRole,
      guestRole: online.session?.guestRole,
    });
    onRecordOutcome(outcome);
  }, [
    activeState.winner,
    mode,
    online.session,
    online.mySeat,
    localRound,
    myRole,
    onRecordOutcome,
    soundOn,
  ]);

  const commitMove = useCallback(
    (next: UnoState, prevTurn: 'A' | 'B') => {
      if (mode === 'online') {
        void online.commitState({
          status: next.winner ? 'finished' : 'playing',
          turn: next.turn,
          winner: next.winner,
          state: next,
        });
        return;
      }
      setLocalState(next);
      if (mode === 'local' && !next.winner && next.turn !== prevTurn) {
        setVeilActive(true);
      }
    },
    [mode, online]
  );

  const isMyTurn =
    mode === 'online'
      ? online.isMyTurn && !activeState.winner
      : mode === 'bot'
      ? !activeState.winner && activeState.turn === 'A'
      : !activeState.winner && !veilActive;

  const handlePlayCard = (card: UnoCard) => {
    if (!isMyTurn) return;
    const top = activeState.discard[activeState.discard.length - 1];
    if (!canPlayUnoCard(card, top, activeState.activeColor)) return;
    if (card.color === 'wild') {
      setPendingWildCardId(card.id);
      return;
    }
    playTone(523, 75, 'triangle', 0.05, soundOn);
    const next = applyUnoPlay(activeState, card.id);
    commitMove(next, activeState.turn);
  };

  const handleChooseWildColor = (color: UnoColor) => {
    if (!pendingWildCardId || !isMyTurn) return;
    playChime(soundOn);
    const next = applyUnoPlay(activeState, pendingWildCardId, color);
    setPendingWildCardId(null);
    commitMove(next, activeState.turn);
  };

  const handleDraw = () => {
    if (!isMyTurn || activeState.drawnThisTurn) return;
    playTone(330, 70, 'sine', 0.04, soundOn);
    const next = applyUnoDraw(activeState);
    if (mode === 'online') {
      void online.commitState({
        status: 'playing',
        turn: next.turn,
        winner: null,
        state: next,
      });
    } else {
      setLocalState(next);
    }
  };

  const handlePass = () => {
    if (!isMyTurn || !activeState.drawnThisTurn) return;
    const next = applyUnoPass(activeState);
    commitMove(next, activeState.turn);
  };

  // Bot turn automation
  useEffect(() => {
    if (mode !== 'bot' || localState.turn !== 'B' || localState.winner) return;
    const timer = window.setTimeout(() => {
      const choice = chooseUnoBotCard(localState);
      if (choice) {
        const chosenColor = choice.color === 'wild' ? chooseUnoBotColor(localState.hands.B) : undefined;
        const next = applyUnoPlay(localState, choice.id, chosenColor);
        playTone(400, 75, 'triangle', 0.04, soundOn);
        setLocalState(next);
      } else if (!localState.drawnThisTurn) {
        setLocalState(applyUnoDraw(localState));
      } else {
        setLocalState(applyUnoPass(localState));
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [mode, localState, soundOn]);

  const handleSwitchMode = (nextMode: GamePlayMode) => {
    setMode(nextMode);
    setPendingWildCardId(null);
    setVeilActive(false);
    if (nextMode !== 'online') {
      setLocalState(createInitialUnoState());
      setLocalRound((r) => r + 1);
    }
  };

  const handleReset = () => {
    setPendingWildCardId(null);
    setVeilActive(false);
    if (mode === 'online') {
      if (!online.session) return;
      void online.commitState({
        status: online.connected ? 'playing' : 'waiting',
        turn: 'A',
        winner: null,
        state: createInitialUnoState(),
      });
    } else {
      setLocalState(createInitialUnoState());
      setLocalRound((r) => r + 1);
    }
  };

  const showTable = mode !== 'online' || (Boolean(online.session) && online.connected);
  const topCard = activeState.discard[activeState.discard.length - 1];
  const mySeat = mode === 'online' ? online.mySeat || 'A' : 'A';
  const opponentSeat = mySeat === 'A' ? 'B' : 'A';
  const visibleHand =
    mode === 'online'
      ? activeState.hands[mySeat]
      : mode === 'bot'
      ? activeState.hands.A
      : activeState.hands[activeState.turn];

  return (
    <div className="space-y-5" data-testid="uno-game">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
          {(
            [
              ['online', t.onlineMode],
              ['bot', t.vsBot],
              ['local', t.passAndPlayMode],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSwitchMode(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                mode === id ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {showTable && (
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-[#be123c] font-medium">
              {seatAName}: {activeState.hands.A.length} {t.unoCardsLeft}
              {activeState.hands.A.length === 1 && !activeState.winner ? ` · ${t.unoShout}` : ''}
            </span>
            <span className="text-[#1c1c1a] font-medium">
              {seatBName}: {activeState.hands.B.length} {t.unoCardsLeft}
              {activeState.hands.B.length === 1 && !activeState.winner ? ` · ${t.unoShout}` : ''}
            </span>
          </div>
        )}
      </div>

      {mode === 'online' && (
        <OnlineGameLobby
          controller={online}
          isDemo={isDemo}
          t={t}
          onCreateInitialState={() => createInitialUnoState()}
        />
      )}

      {showTable && (
        <>
          {/* Table Center: Draw Pile + Top Discard */}
          <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-2xl p-6 flex flex-col items-center gap-4">
            <div className="text-xs font-medium text-[#5c5b57] text-center">
              <span className="text-[#1c1c1a]">
                {activeState.winner
                  ? `${getName(activeState.winner)} ${t.winsLabel}!`
                  : `${t.turnLabel}: ${getName(activeState.turn)}`}
              </span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{renderEventText()}</span>
            </div>

            {mode === 'online' && (
              <div className="text-[11px] text-[#5c5b57]">
                {t.onlineOpponentCards}: {getName(opponentSeat)} ({activeState.hands[opponentSeat].length})
              </div>
            )}

            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                disabled={!isMyTurn || activeState.drawnThisTurn}
                onClick={handleDraw}
                className="w-20 h-28 rounded-xl bg-[#1c1c1a] border-2 border-[#33332f] text-white flex flex-col items-center justify-center gap-1 shadow-sm hover:-translate-y-0.5 transition-transform disabled:opacity-50 cursor-pointer"
              >
                <Layers className="w-5 h-5" />
                <span className="text-[10px] font-medium">{t.unoDrawCard}</span>
                <span className="font-mono text-[10px] opacity-70 tabular-nums">{activeState.deck.length}</span>
              </button>

              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-20 h-28 rounded-xl border-2 flex items-center justify-center font-display text-3xl font-semibold shadow-sm ${
                    COLOR_STYLES[topCard.color === 'wild' ? activeState.activeColor : topCard.color]
                  }`}
                >
                  {formatCardValue(topCard.value)}
                </div>
                <span className="text-[11px] font-medium text-[#5c5b57]">
                  {colorLabel(activeState.activeColor)}
                </span>
              </div>
            </div>

            {pendingWildCardId && isMyTurn && (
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
              {activeState.drawnThisTurn && isMyTurn && (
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
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {mode === 'online' ? t.onlineRematch : t.newGame}
              </button>
            </div>
          </div>

          {/* Player Hand */}
          {mode === 'local' && veilActive ? (
            <div className="bg-white border border-[#e4e3dd] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#1c1c1a]">
                {t.unoPassDevice} {getName(activeState.turn)}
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
                const playable =
                  isMyTurn && !pendingWildCardId && canPlayUnoCard(card, topCard, activeState.activeColor);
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
        </>
      )}
    </div>
  );
}
