import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Coffee,
  Compass,
  Heart,
  Moon,
  Music,
  RotateCcw,
  Shuffle,
  Star,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CoupleRoom, GameId, GameScore } from '../types';
import {
  LOCALIZED_QUESTIONS,
  LOCALIZED_WYR_PROMPTS,
  type LanguageCode,
  type TranslationDict,
} from '../i18n/translations';
import {
  chooseBotMove,
  createMemoryDeck,
  evaluateTicTacToe,
  type CellMark,
  type MemoryCard,
} from '../utils/rules';
import {
  mapSeatWinnerToRoomOutcome,
  resolveGamePlayers,
  type GamePlayMode,
} from '../utils/duoGames';
import { playChime, playTone, playWin } from '../utils/sound';
import { MonopolyGame, SnakesAndLaddersGame } from './BoardGames';
import { OnlineGameLobby, useOnlineGameSession } from './OnlineGameLobby';
import { UnoGame } from './UnoGame';

interface GamesViewProps {
  room: CoupleRoom;
  myRole: 'a' | 'b';
  userId: string | null;
  isDemo: boolean;
  lang: LanguageCode;
  t: TranslationDict;
  scores: Record<GameId, GameScore>;
  onRecordOutcome: (
    gameId: GameId,
    outcome: 'a' | 'b' | 'draw' | 'bot',
    bestMoves?: number
  ) => void;
  onUpdateScore: (gameId: GameId, patch: Partial<GameScore>) => void;
}

interface OnlineTttState {
  board: CellMark[];
  turn: 'A' | 'B';
  winner: 'A' | 'B' | 'draw' | null;
}

interface OnlineMemoryState {
  deck: MemoryCard[];
  flippedUids: string[];
  moves: number;
  turn: 'A' | 'B';
  pairs: { A: number; B: number };
  winner: 'A' | 'B' | 'draw' | null;
}

function createInitialTttState(): OnlineTttState {
  return { board: Array(9).fill(null), turn: 'A', winner: null };
}

function createInitialMemoryState(): OnlineMemoryState {
  return {
    deck: createMemoryDeck(),
    flippedUids: [],
    moves: 0,
    turn: 'A',
    pairs: { A: 0, B: 0 },
    winner: null,
  };
}

function MemorySymbolIcon({ symbol }: { symbol: string }) {
  const cls = 'w-7 h-7 text-[#1c1c1a]';
  switch (symbol) {
    case 'coffee': return <Coffee className={cls} />;
    case 'compass': return <Compass className={cls} />;
    case 'camera': return <Camera className={cls} />;
    case 'music': return <Music className={cls} />;
    case 'moon': return <Moon className={cls} />;
    default: return <Utensils className={cls} />;
  }
}

export function GamesView({
  room,
  myRole,
  userId,
  isDemo,
  lang,
  t,
  scores,
  onRecordOutcome,
  onUpdateScore,
}: GamesViewProps) {
  const nameA = room.partnerAName || 'A';
  const nameB = room.partnerBName || t.waitingForPartner;
  const myDisplayName = myRole === 'a' ? nameA : nameB;

  const GAME_TABS: ReadonlyArray<{ id: GameId; label: string; subtitle: string }> = [
    { id: 'uno', label: t.gameUno, subtitle: t.gameUnoSub },
    { id: 'monopoly', label: t.gameMonopoly, subtitle: t.gameMonopolySub },
    { id: 'snakes', label: t.gameSnakes, subtitle: t.gameSnakesSub },
    { id: 'tic-tac-toe', label: t.gameTtt, subtitle: t.gameTttSub },
    { id: 'memory-match', label: t.gameMemory, subtitle: t.gameMemorySub },
    { id: 'would-you-rather', label: t.gameWyr, subtitle: t.gameWyrSub },
    { id: 'question-deck', label: t.gameQuestions, subtitle: t.gameQuestionsSub },
  ];

  const [activeGame, setActiveGame] = useState<GameId>('uno');
  const [soundOn, setSoundOn] = useState(true);

  const wyrPrompts = LOCALIZED_WYR_PROMPTS[lang];
  const questionsList = LOCALIZED_QUESTIONS[lang];

  // --- Would You Rather state ---
  const [wyrIndex, setWyrIndex] = useState(0);
  const [wyrPickA, setWyrPickA] = useState<'A' | 'B' | null>(null);
  const [wyrPickB, setWyrPickB] = useState<'A' | 'B' | null>(null);
  const wyrPrompt = wyrPrompts[wyrIndex % wyrPrompts.length];
  const wyrRevealed = wyrPickA !== null && wyrPickB !== null;

  const handleWyrPick = (choice: 'A' | 'B') => {
    playTone(choice === 'A' ? 440 : 523.25, 90, 'sine', 0.05, soundOn);
    if (wyrPickA === null) {
      setWyrPickA(choice);
      return;
    }
    if (wyrPickB === null) {
      setWyrPickB(choice);
      const isMatch = wyrPickA === choice;
      const cur = scores['would-you-rather'];
      if (isMatch) playWin(soundOn);
      else playChime(soundOn);
      onUpdateScore('would-you-rather', {
        drawsOrMatches: cur.drawsOrMatches + (isMatch ? 1 : 0),
        roundsPlayed: cur.roundsPlayed + 1,
      });
    }
  };

  const handleNextWyr = () => {
    setWyrPickA(null);
    setWyrPickB(null);
    setWyrIndex((i) => (i + 1) % wyrPrompts.length);
  };

  // --- Memory Match state (online 2-device + local) ---
  const [mmMode, setMmMode] = useState<'online' | 'local'>('online');
  const [mmLocal, setMmLocal] = useState<OnlineMemoryState>(() => createInitialMemoryState());
  const [mmLocalRound, setMmLocalRound] = useState(1);
  const [mmBusy, setMmBusy] = useState(false);
  const mmRecordedRef = useRef('');
  const mmSoundRef = useRef('');

  const mmOnline = useOnlineGameSession<OnlineMemoryState>({
    gameId: 'memory-match',
    active: activeGame === 'memory-match' && mmMode === 'online',
    userId,
    myName: myDisplayName,
    myRole,
    isDemo,
    t,
  });

  const mmState = mmMode === 'online' && mmOnline.session ? mmOnline.session.state : mmLocal;
  const mmPlayers = resolveGamePlayers({
    room,
    myRole,
    mode: mmMode,
    botName: t.botName,
    waitingLabel: t.waitingForPartner,
    onlineHostName: mmOnline.session?.hostName,
    onlineGuestName: mmOnline.session?.guestName,
  });
  const mmComplete = mmState.deck.every((c) => c.matched);

  useEffect(() => {
    if (!mmState.winner) return;
    const key =
      mmMode === 'online'
        ? mmOnline.session
          ? `online:${mmOnline.session.code}:${mmOnline.session.moveNonce}`
          : ''
        : `local:${mmLocalRound}`;
    if (!key) return;
    if (mmSoundRef.current !== key) {
      mmSoundRef.current = key;
      playWin(soundOn);
    }
    if (mmRecordedRef.current === key) return;
    if (mmMode === 'online' && mmOnline.mySeat !== 'A') return;
    mmRecordedRef.current = key;
    onRecordOutcome(
      'memory-match',
      mapSeatWinnerToRoomOutcome({
        seatWinner: mmState.winner,
        mode: mmMode,
        myRole,
        hostRole: mmOnline.session?.hostRole,
        guestRole: mmOnline.session?.guestRole,
      }),
      mmState.moves
    );
  }, [mmState.winner, mmState.moves, mmMode, mmOnline.session, mmOnline.mySeat, mmLocalRound, myRole, onRecordOutcome, soundOn]);

  const commitMemory = (next: OnlineMemoryState) => {
    if (mmMode === 'online') {
      void mmOnline.commitState({
        status: next.winner ? 'finished' : 'playing',
        turn: next.turn,
        winner: next.winner,
        state: next,
      });
    } else {
      setMmLocal(next);
    }
  };

  const mmIsMyTurn =
    mmMode === 'online'
      ? mmOnline.isMyTurn && !mmState.winner
      : !mmState.winner;

  const handleFlipCard = (uid: string) => {
    if (mmBusy || !mmIsMyTurn || mmState.flippedUids.length >= 2) return;
    const card = mmState.deck.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    playTone(392, 70, 'triangle', 0.04, soundOn);
    const updated = mmState.deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextFlipped = [...mmState.flippedUids, uid];

    if (nextFlipped.length < 2) {
      commitMemory({ ...mmState, deck: updated, flippedUids: nextFlipped });
      return;
    }

    const [firstId, secondId] = nextFlipped;
    const c1 = updated.find((c) => c.uid === firstId)!;
    const c2 = updated.find((c) => c.uid === secondId)!;
    const nextMoves = mmState.moves + 1;

    if (c1.pairId === c2.pairId) {
      playChime(soundOn);
      const matchedDeck = updated.map((c) =>
        c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
      );
      const nextPairs = { ...mmState.pairs, [mmState.turn]: mmState.pairs[mmState.turn] + 1 };
      const done = matchedDeck.every((c) => c.matched);
      const winner: OnlineMemoryState['winner'] = done
        ? nextPairs.A > nextPairs.B
          ? 'A'
          : nextPairs.B > nextPairs.A
          ? 'B'
          : 'draw'
        : null;
      commitMemory({
        deck: matchedDeck,
        flippedUids: [],
        moves: nextMoves,
        turn: mmState.turn,
        pairs: nextPairs,
        winner,
      });
    } else {
      const revealState: OnlineMemoryState = {
        ...mmState,
        deck: updated,
        flippedUids: nextFlipped,
        moves: nextMoves,
      };
      commitMemory(revealState);
      setMmBusy(true);
      window.setTimeout(() => {
        const nextTurn: 'A' | 'B' = mmState.turn === 'A' ? 'B' : 'A';
        const resetDeck = updated.map((c) =>
          c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
        );
        commitMemory({
          ...revealState,
          deck: resetDeck,
          flippedUids: [],
          turn: nextTurn,
        });
        setMmBusy(false);
      }, 700);
    }
  };

  const resetMemoryMatch = () => {
    setMmBusy(false);
    if (mmMode === 'online') {
      if (!mmOnline.session) return;
      void mmOnline.commitState({
        status: mmOnline.connected ? 'playing' : 'waiting',
        turn: 'A',
        winner: null,
        state: createInitialMemoryState(),
      });
    } else {
      setMmLocal(createInitialMemoryState());
      setMmLocalRound((r) => r + 1);
    }
  };

  // --- Tic-Tac-Toe state (online 2-device + bot + local) ---
  const [tttMode, setTttMode] = useState<GamePlayMode>('online');
  const [tttLocal, setTttLocal] = useState<OnlineTttState>(() => createInitialTttState());
  const [tttLocalRound, setTttLocalRound] = useState(1);
  const tttRecordedRef = useRef('');
  const tttSoundRef = useRef('');

  const tttOnline = useOnlineGameSession<OnlineTttState>({
    gameId: 'tic-tac-toe',
    active: activeGame === 'tic-tac-toe' && tttMode === 'online',
    userId,
    myName: myDisplayName,
    myRole,
    isDemo,
    t,
  });

  const tttState = tttMode === 'online' && tttOnline.session ? tttOnline.session.state : tttLocal;
  const tttResult = evaluateTicTacToe(tttState.board);
  const tttPlayers = resolveGamePlayers({
    room,
    myRole,
    mode: tttMode,
    botName: t.botName,
    waitingLabel: t.waitingForPartner,
    onlineHostName: tttOnline.session?.hostName,
    onlineGuestName: tttOnline.session?.guestName,
  });

  useEffect(() => {
    if (!tttResult.winner) return;
    const key =
      tttMode === 'online'
        ? tttOnline.session
          ? `online:${tttOnline.session.code}:${tttOnline.session.moveNonce}`
          : ''
        : `local:${tttMode}:${tttLocalRound}`;
    if (!key) return;
    if (tttSoundRef.current !== key) {
      tttSoundRef.current = key;
      playWin(soundOn);
    }
    if (tttRecordedRef.current === key) return;
    if (tttMode === 'online' && tttOnline.mySeat !== 'A') return;
    tttRecordedRef.current = key;
    onRecordOutcome(
      'tic-tac-toe',
      mapSeatWinnerToRoomOutcome({
        seatWinner: tttResult.winner,
        mode: tttMode,
        myRole,
        hostRole: tttOnline.session?.hostRole,
        guestRole: tttOnline.session?.guestRole,
      })
    );
  }, [tttResult.winner, tttMode, tttOnline.session, tttOnline.mySeat, tttLocalRound, myRole, onRecordOutcome, soundOn]);

  const commitBoardMove = (idx: number, player: 'A' | 'B', currentBoard: CellMark[]) => {
    const nextBoard = [...currentBoard];
    nextBoard[idx] = player;
    playTone(player === 'A' ? 523 : 392, 85, 'sine', 0.05, soundOn);
    const res = evaluateTicTacToe(nextBoard);
    const nextState: OnlineTttState = {
      board: nextBoard,
      turn: res.winner ? player : player === 'A' ? 'B' : 'A',
      winner: res.winner,
    };
    if (tttMode === 'online') {
      void tttOnline.commitState({
        status: res.winner ? 'finished' : 'playing',
        turn: nextState.turn,
        winner: res.winner,
        state: nextState,
      });
    } else {
      setTttLocal(nextState);
    }
  };

  useEffect(() => {
    if (activeGame !== 'tic-tac-toe' || tttMode !== 'bot' || tttLocal.turn !== 'B' || tttResult.winner) return;
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(tttLocal.board);
      if (move >= 0) commitBoardMove(move, 'B', tttLocal.board);
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGame, tttMode, tttLocal.turn, tttResult.winner, tttLocal.board]);

  const tttIsMyTurn =
    tttMode === 'online'
      ? tttOnline.isMyTurn && !tttResult.winner
      : tttMode === 'bot'
      ? !tttResult.winner && tttState.turn === 'A'
      : !tttResult.winner;

  const handleTttClick = (idx: number) => {
    if (tttState.board[idx] || !tttIsMyTurn) return;
    commitBoardMove(idx, tttState.turn, tttState.board);
  };

  const resetTtt = () => {
    if (tttMode === 'online') {
      if (!tttOnline.session) return;
      void tttOnline.commitState({
        status: tttOnline.connected ? 'playing' : 'waiting',
        turn: 'A',
        winner: null,
        state: createInitialTttState(),
      });
    } else {
      setTttLocal(createInitialTttState());
      setTttLocalRound((r) => r + 1);
    }
  };

  // --- Question Deck state ---
  const [deckCategory, setDeckCategory] = useState<'All' | 'Romantic' | 'Fun' | 'Deep' | 'Future'>('All');
  const [qIndex, setQIndex] = useState(0);
  const [qFlipped, setQFlipped] = useState(false);

  const filteredQuestions =
    deckCategory === 'All' ? questionsList : questionsList.filter((q) => q.category === deckCategory);
  const activeQuestion = filteredQuestions[qIndex % filteredQuestions.length];

  const handleNextQuestion = () => {
    playChime(soundOn);
    setQFlipped(false);
    setQIndex((i) => (i + 1) % filteredQuestions.length);
    const cur = scores['question-deck'];
    onUpdateScore('question-deck', { roundsPlayed: cur.roundsPlayed + 1 });
  };

  const handleShuffleQuestion = () => {
    playTone(587, 80, 'triangle', 0.04, soundOn);
    setQFlipped(false);
    setQIndex(Math.floor(Math.random() * filteredQuestions.length));
  };

  const catLabel = (cat: 'All' | 'Romantic' | 'Fun' | 'Deep' | 'Future') => {
    switch (cat) {
      case 'Romantic': return t.qRomantic;
      case 'Fun': return t.qFun;
      case 'Deep': return t.qDeep;
      case 'Future': return t.qFuture;
      default: return t.qAll;
    }
  };

  const currentTabMeta = GAME_TABS.find((gt) => gt.id === activeGame)!;
  const showMmBoard = mmMode !== 'online' || (Boolean(mmOnline.session) && mmOnline.connected);
  const showTttBoard = tttMode !== 'online' || (Boolean(tttOnline.session) && tttOnline.connected);

  return (
    <div className="space-y-8 animate-settle">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.gamesTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#5c5b57]">{currentTabMeta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={soundOn}
          className="self-start md:self-auto inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] transition-colors cursor-pointer whitespace-nowrap"
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-[#5c5b57]" />}
          {soundOn ? t.soundOn : t.soundOff}
        </button>
      </div>

      {/* Segmented Game Selector */}
      <div role="tablist" aria-label={t.gamesTitle} className="flex flex-wrap gap-1.5 p-1 bg-[#eae9e3] rounded-xl w-fit">
        {GAME_TABS.map((tab) => {
          const active = activeGame === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveGame(tab.id)}
              className={`px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Game Surface */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#e4e3dd] rounded-2xl p-6 md:p-8">
          {activeGame === 'uno' && (
            <UnoGame
              room={room}
              myRole={myRole}
              userId={userId}
              isDemo={isDemo}
              t={t}
              soundOn={soundOn}
              onRecordOutcome={(outcome) => onRecordOutcome('uno', outcome)}
            />
          )}

          {activeGame === 'monopoly' && (
            <MonopolyGame
              room={room}
              myRole={myRole}
              userId={userId}
              isDemo={isDemo}
              t={t}
              soundOn={soundOn}
              onRecordOutcome={(gid, outcome) => onRecordOutcome(gid, outcome)}
            />
          )}

          {activeGame === 'snakes' && (
            <SnakesAndLaddersGame
              room={room}
              myRole={myRole}
              userId={userId}
              isDemo={isDemo}
              t={t}
              soundOn={soundOn}
              onRecordOutcome={(gid, outcome) => onRecordOutcome(gid, outcome)}
            />
          )}

          {activeGame === 'tic-tac-toe' && (
            <div className="space-y-5">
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
                      onClick={() => {
                        setTttMode(id);
                        if (id !== 'online') {
                          setTttLocal(createInitialTttState());
                          setTttLocalRound((r) => r + 1);
                        }
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                        tttMode === id ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {showTttBoard && (
                  <div className="text-sm font-medium text-[#1c1c1a]">
                    {tttResult.winner === 'draw'
                      ? t.friendlyDraw
                      : tttResult.winner === 'A'
                      ? `${tttPlayers.seatAName} ${t.winsLabel}!`
                      : tttResult.winner === 'B'
                      ? `${tttPlayers.seatBName} ${t.winsLabel}!`
                      : `${t.turnLabel}: ${tttState.turn === 'A' ? tttPlayers.seatAName : tttPlayers.seatBName}`}
                  </div>
                )}
              </div>

              {tttMode === 'online' && (
                <OnlineGameLobby
                  controller={tttOnline}
                  isDemo={isDemo}
                  t={t}
                  onCreateInitialState={() => createInitialTttState()}
                />
              )}

              {showTttBoard && (
                <>
                  <div className="max-w-[340px] mx-auto grid grid-cols-3 gap-3" data-testid="tictactoe-board">
                    {tttState.board.map((cell, idx) => {
                      const isWinCell = tttResult.line?.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!tttIsMyTurn || Boolean(cell)}
                          onClick={() => handleTttClick(idx)}
                          aria-label={`${idx + 1}`}
                          className={`aspect-square rounded-xl border flex items-center justify-center transition-colors ${
                            isWinCell
                              ? 'bg-[#fff1f2] border-[#be123c]'
                              : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                          } ${tttIsMyTurn && !cell ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          {cell === 'A' && <Heart className="w-9 h-9 text-[#be123c] fill-[#be123c]" />}
                          {cell === 'B' && <Star className="w-9 h-9 text-[#1c1c1a] fill-[#1c1c1a]" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={resetTtt}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {tttMode === 'online' ? t.onlineRematch : t.playAgain}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeGame === 'memory-match' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setMmMode('online')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      mmMode === 'online' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                    }`}
                  >
                    {t.onlineMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMmMode('local');
                      setMmLocal(createInitialMemoryState());
                      setMmLocalRound((r) => r + 1);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      mmMode === 'local' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                    }`}
                  >
                    {t.passAndPlayMode}
                  </button>
                </div>

                {showMmBoard && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5c5b57] font-mono tabular-nums">
                    <span className="font-sans text-sm font-medium text-[#1c1c1a]">
                      {mmComplete
                        ? mmState.pairs.A === mmState.pairs.B
                          ? t.tieGame
                          : `${mmState.pairs.A > mmState.pairs.B ? mmPlayers.seatAName : mmPlayers.seatBName} ${t.winsLabel} ${Math.max(mmState.pairs.A, mmState.pairs.B)}–${Math.min(mmState.pairs.A, mmState.pairs.B)}`
                        : `${t.turnLabel}: ${mmState.turn === 'A' ? mmPlayers.seatAName : mmPlayers.seatBName}`}
                    </span>
                    <span>{t.movesLabel}: {mmState.moves}</span>
                    <span>
                      {mmPlayers.seatAName}: {mmState.pairs.A} · {mmPlayers.seatBName}: {mmState.pairs.B}
                    </span>
                    <button
                      type="button"
                      onClick={resetMemoryMatch}
                      className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {mmMode === 'online' ? t.onlineRematch : t.restart}
                    </button>
                  </div>
                )}
              </div>

              {mmMode === 'online' && (
                <OnlineGameLobby
                  controller={mmOnline}
                  isDemo={isDemo}
                  t={t}
                  onCreateInitialState={() => createInitialMemoryState()}
                />
              )}

              {showMmBoard && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {mmState.deck.map((card) => {
                    const showFace = card.flipped || card.matched;
                    const localizedLabel =
                      t.memoryLabels[card.symbol as keyof TranslationDict['memoryLabels']] || card.label;
                    return (
                      <button
                        key={card.uid}
                        type="button"
                        disabled={!mmIsMyTurn || mmBusy || showFace}
                        onClick={() => handleFlipCard(card.uid)}
                        aria-label={showFace ? localizedLabel : t.gameMemory}
                        className={`h-24 sm:h-28 rounded-xl border transition-all flex flex-col items-center justify-center gap-1.5 ${
                          card.matched
                            ? 'bg-[#f0f5e8] border-[#3f6212]/40'
                            : showFace
                            ? 'bg-white border-[#1c1c1a]'
                            : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                        } ${mmIsMyTurn && !mmBusy && !showFace ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {showFace ? (
                          <>
                            <MemorySymbolIcon symbol={card.symbol} />
                            <span className="text-[11px] font-medium text-[#5c5b57]">{localizedLabel}</span>
                          </>
                        ) : (
                          <Heart className="w-4 h-4 text-[#b5b3ab]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeGame === 'would-you-rather' && (
            <div className="space-y-7">
              <div className="flex items-center justify-between text-xs text-[#5c5b57]">
                <span>
                  {wyrPrompt.category}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {t.wyrPromptOf} {wyrIndex + 1} / {wyrPrompts.length}
                </span>
                <span className="font-medium text-[#1c1c1a]">
                  {wyrPickA === null
                    ? `${nameA} ${t.wyrSecretTurn}`
                    : wyrPickB === null
                    ? `${nameB} ${t.wyrPassTurn}`
                    : wyrPickA === wyrPickB
                    ? t.wyrExactMatch
                    : t.wyrDifferent}
                </span>
              </div>

              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#1c1c1a] leading-tight">
                {t.wyrWhichOne}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['A', 'B'] as const).map((opt) => {
                  const text = opt === 'A' ? wyrPrompt.optionA : wyrPrompt.optionB;
                  const aPicked = wyrRevealed && wyrPickA === opt;
                  const bPicked = wyrRevealed && wyrPickB === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={wyrRevealed}
                      onClick={() => handleWyrPick(opt)}
                      className={`text-left p-6 rounded-xl border transition-all min-h-[140px] flex flex-col justify-between cursor-pointer disabled:cursor-default ${
                        aPicked && bPicked
                          ? 'bg-[#fff1f2] border-[#be123c]'
                          : aPicked || bPicked
                          ? 'bg-[#f7f7f5] border-[#1c1c1a]'
                          : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                      }`}
                    >
                      <span className="text-xs text-[#5c5b57]">{t.wyrOption} {opt}</span>
                      <span className="font-display text-lg font-medium text-[#1c1c1a] leading-snug my-2">
                        {text}
                      </span>
                      <span className="text-xs font-medium text-[#be123c] min-h-[18px]">
                        {aPicked && bPicked
                          ? `${t.wyrBoth} (${nameA} & ${nameB})`
                          : aPicked
                          ? `${t.wyrPickedBy} ${nameA}`
                          : bPicked
                          ? `${t.wyrPickedBy} ${nameB}`
                          : !wyrRevealed
                          ? t.wyrTapLock
                          : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#5c5b57]">
                  {wyrRevealed
                    ? wyrPickA === wyrPickB
                      ? t.wyrMatchMsg
                      : t.wyrDebateMsg
                    : t.wyrHiddenHint}
                </span>
                <button
                  type="button"
                  onClick={handleNextWyr}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] transition-colors cursor-pointer"
                >
                  {t.wyrNextPrompt}
                </button>
              </div>
            </div>
          )}

          {activeGame === 'question-deck' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Romantic', 'Fun', 'Deep', 'Future'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setDeckCategory(cat);
                        setQIndex(0);
                        setQFlipped(false);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        deckCategory === cat ? 'bg-[#1c1c1a] text-white' : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                      }`}
                    >
                      {catLabel(cat)}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#5c5b57] tabular-nums">
                  {t.qCardOf} {(qIndex % filteredQuestions.length) + 1} / {filteredQuestions.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setQFlipped((f) => !f)}
                className="w-full min-h-[220px] p-8 md:p-10 rounded-2xl border border-[#e4e3dd] bg-[#f7f7f5] hover:border-[#1c1c1a] transition-colors flex flex-col items-center justify-center text-center gap-4 cursor-pointer"
              >
                <span className="text-xs text-[#5c5b57]">
                  {catLabel(activeQuestion.category)}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {qFlipped ? t.qFollowUp : t.qTapFollowUp}
                </span>
                <p className="font-display text-2xl md:text-3xl font-medium text-[#1c1c1a] leading-snug max-w-[34ch]">
                  {qFlipped ? t.qFollowUpBody : activeQuestion.prompt}
                </p>
              </button>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleShuffleQuestion}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  {t.qShuffle}
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer"
                >
                  {t.qNextCard}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Clean Scoreboard Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-5">
          <h3 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.scoreboard}</h3>
          <dl className="divide-y divide-[#e4e3dd] text-sm">
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameUno}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores.uno.partnerAWins}–{scores.uno.partnerBWins}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameMonopoly}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores.monopoly.partnerAWins}–{scores.monopoly.partnerBWins}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameSnakes}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores.snakes.partnerAWins}–{scores.snakes.partnerBWins}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameTtt}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['tic-tac-toe'].partnerAWins}–{scores['tic-tac-toe'].partnerBWins}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameMemory}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['memory-match'].bestMoves || '—'}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameWyr}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['would-you-rather'].drawsOrMatches} / {scores['would-you-rather'].roundsPlayed}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.heartsLabel} ({nameA})</dt>
              <dd className="font-mono font-medium text-[#be123c] tabular-nums">
                {scores['tic-tac-toe'].partnerAWins + scores['memory-match'].partnerAWins + scores.monopoly.partnerAWins + scores.snakes.partnerAWins + scores.uno.partnerAWins}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.starsLabel} ({nameB})</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['tic-tac-toe'].partnerBWins + scores['memory-match'].partnerBWins + scores.monopoly.partnerBWins + scores.snakes.partnerBWins + scores.uno.partnerBWins}
              </dd>
            </div>
          </dl>
        </aside>
      </section>
    </div>
  );
}
