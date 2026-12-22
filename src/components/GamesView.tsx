import { useEffect, useState } from 'react';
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
import { playChime, playTone, playWin } from '../utils/sound';
import { MonopolyGame, SnakesAndLaddersGame } from './BoardGames';
import { UnoGame } from './UnoGame';

interface GamesViewProps {
  room: CoupleRoom;
  lang: LanguageCode;
  t: TranslationDict;
  scores: Record<GameId, GameScore>;
  onUpdateScore: (gameId: GameId, patch: Partial<GameScore>) => void;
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

export function GamesView({ room, lang, t, scores, onUpdateScore }: GamesViewProps) {
  const nameA = room.partnerAName || 'A';
  const nameB = room.partnerBName || t.waitingForPartner;

  const GAME_TABS: ReadonlyArray<{ id: GameId; label: string; subtitle: string }> = [
    { id: 'uno', label: t.gameUno, subtitle: t.gameUnoSub },
    { id: 'monopoly', label: t.gameMonopoly, subtitle: t.gameMonopolySub },
    { id: 'snakes', label: t.gameSnakes, subtitle: t.gameSnakesSub },
    { id: 'would-you-rather', label: t.gameWyr, subtitle: t.gameWyrSub },
    { id: 'memory-match', label: t.gameMemory, subtitle: t.gameMemorySub },
    { id: 'tic-tac-toe', label: t.gameTtt, subtitle: t.gameTttSub },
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

  // --- Memory Match state ---
  const [deck, setDeck] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [mmTurn, setMmTurn] = useState<'A' | 'B'>('A');
  const [mmPairs, setMmPairs] = useState({ A: 0, B: 0 });
  const [mmBusy, setMmBusy] = useState(false);

  const mmComplete = deck.every((c) => c.matched);

  const handleFlipCard = (uid: string) => {
    if (mmBusy) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    playTone(392, 70, 'triangle', 0.04, soundOn);
    const updated = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedUids, uid];
    setDeck(updated);
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstId, secondId] = nextFlipped;
      const c1 = updated.find((c) => c.uid === firstId)!;
      const c2 = updated.find((c) => c.uid === secondId)!;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (c1.pairId === c2.pairId) {
        playChime(soundOn);
        const matchedDeck = updated.map((c) =>
          c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
        );
        const nextPairs = { ...mmPairs, [mmTurn]: mmPairs[mmTurn] + 1 };
        setDeck(matchedDeck);
        setMmPairs(nextPairs);
        setFlippedUids([]);

        if (matchedDeck.every((c) => c.matched)) {
          playWin(soundOn);
          const cur = scores['memory-match'];
          const winnerA = nextPairs.A > nextPairs.B ? 1 : 0;
          const winnerB = nextPairs.B > nextPairs.A ? 1 : 0;
          const draw = nextPairs.A === nextPairs.B ? 1 : 0;
          onUpdateScore('memory-match', {
            partnerAWins: cur.partnerAWins + winnerA,
            partnerBWins: cur.partnerBWins + winnerB,
            drawsOrMatches: cur.drawsOrMatches + draw,
            bestMoves: cur.bestMoves === 0 ? nextMoves : Math.min(cur.bestMoves, nextMoves),
            roundsPlayed: cur.roundsPlayed + 1,
          });
        }
      } else {
        setMmBusy(true);
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c) => (c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c))
          );
          setFlippedUids([]);
          setMmTurn((curTurn) => (curTurn === 'A' ? 'B' : 'A'));
          setMmBusy(false);
        }, 680);
      }
    }
  };

  const resetMemoryMatch = () => {
    setDeck(createMemoryDeck());
    setFlippedUids([]);
    setMoves(0);
    setMmPairs({ A: 0, B: 0 });
    setMmTurn('A');
    setMmBusy(false);
  };

  // --- Tic-Tac-Toe state ---
  const [board, setBoard] = useState<CellMark[]>(() => Array(9).fill(null));
  const [tttTurn, setTttTurn] = useState<'A' | 'B'>('A');
  const [tttMode, setTttMode] = useState<'pvp' | 'bot'>('bot');
  const tttResult = evaluateTicTacToe(board);

  const commitBoardMove = (idx: number, player: 'A' | 'B', currentBoard: CellMark[]) => {
    const next = [...currentBoard];
    next[idx] = player;
    setBoard(next);
    playTone(player === 'A' ? 523 : 392, 85, 'sine', 0.05, soundOn);
    const res = evaluateTicTacToe(next);
    if (res.winner) {
      playWin(soundOn);
      const cur = scores['tic-tac-toe'];
      onUpdateScore('tic-tac-toe', {
        partnerAWins: cur.partnerAWins + (res.winner === 'A' ? 1 : 0),
        partnerBWins: cur.partnerBWins + (res.winner === 'B' ? 1 : 0),
        drawsOrMatches: cur.drawsOrMatches + (res.winner === 'draw' ? 1 : 0),
        roundsPlayed: cur.roundsPlayed + 1,
      });
    } else {
      setTttTurn(player === 'A' ? 'B' : 'A');
    }
  };

  useEffect(() => {
    if (activeGame !== 'tic-tac-toe' || tttMode !== 'bot' || tttTurn !== 'B' || tttResult.winner) return;
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(board);
      if (move >= 0) commitBoardMove(move, 'B', board);
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGame, tttMode, tttTurn, tttResult.winner, board]);

  const handleTttClick = (idx: number) => {
    if (board[idx] || tttResult.winner) return;
    if (tttMode === 'bot' && tttTurn === 'B') return;
    commitBoardMove(idx, tttTurn, board);
  };

  const resetTtt = () => {
    setBoard(Array(9).fill(null));
    setTttTurn('A');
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

  const recordBoardWin = (gid: 'monopoly' | 'snakes' | 'uno', winner: 'A' | 'B') => {
    const cur = scores[gid];
    onUpdateScore(gid, {
      partnerAWins: cur.partnerAWins + (winner === 'A' ? 1 : 0),
      partnerBWins: cur.partnerBWins + (winner === 'B' ? 1 : 0),
      roundsPlayed: cur.roundsPlayed + 1,
    });
  };

  const currentTabMeta = GAME_TABS.find((gt) => gt.id === activeGame)!;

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
              t={t}
              soundOn={soundOn}
              onWin={(winner) => recordBoardWin('uno', winner)}
            />
          )}

          {activeGame === 'monopoly' && (
            <MonopolyGame
              room={room}
              t={t}
              soundOn={soundOn}
              onWin={recordBoardWin}
            />
          )}

          {activeGame === 'snakes' && (
            <SnakesAndLaddersGame
              room={room}
              t={t}
              soundOn={soundOn}
              onWin={recordBoardWin}
            />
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

          {activeGame === 'memory-match' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-medium text-[#1c1c1a]">
                  {mmComplete
                    ? mmPairs.A === mmPairs.B
                      ? t.tieGame
                      : `${mmPairs.A > mmPairs.B ? nameA : nameB} ${t.winsLabel} ${Math.max(mmPairs.A, mmPairs.B)}–${Math.min(mmPairs.A, mmPairs.B)}`
                    : `${t.turnLabel}: ${mmTurn === 'A' ? nameA : nameB}`}
                </div>
                <div className="flex items-center gap-4 text-xs text-[#5c5b57] font-mono tabular-nums">
                  <span>{t.movesLabel}: {moves}</span>
                  <span>
                    {nameA}: {mmPairs.A} · {nameB}: {mmPairs.B}
                  </span>
                  <button
                    type="button"
                    onClick={resetMemoryMatch}
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.restart}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {deck.map((card) => {
                  const showFace = card.flipped || card.matched;
                  const localizedLabel = t.memoryLabels[card.symbol as keyof TranslationDict['memoryLabels']] || card.label;
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleFlipCard(card.uid)}
                      aria-label={showFace ? localizedLabel : t.gameMemory}
                      className={`h-24 sm:h-28 rounded-xl border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        card.matched
                          ? 'bg-[#f0f5e8] border-[#3f6212]/40'
                          : showFace
                          ? 'bg-white border-[#1c1c1a]'
                          : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                      }`}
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
            </div>
          )}

          {activeGame === 'tic-tac-toe' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setTttMode('pvp');
                      resetTtt();
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      tttMode === 'pvp' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                    }`}
                  >
                    {t.twoPlayers}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTttMode('bot');
                      resetTtt();
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      tttMode === 'bot' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                    }`}
                  >
                    {t.vsBot}
                  </button>
                </div>

                <div className="text-sm font-medium text-[#1c1c1a]">
                  {tttResult.winner === 'draw'
                    ? t.friendlyDraw
                    : tttResult.winner === 'A'
                    ? `${nameA} ${t.winsLabel}!`
                    : tttResult.winner === 'B'
                    ? `${tttMode === 'bot' ? t.botName : nameB} ${t.winsLabel}!`
                    : `${t.turnLabel}: ${tttTurn === 'A' ? nameA : tttMode === 'bot' ? t.botName : nameB}`}
                </div>
              </div>

              <div className="max-w-[340px] mx-auto grid grid-cols-3 gap-3" data-testid="tictactoe-board">
                {board.map((cell, idx) => {
                  const isWinCell = tttResult.line?.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTttClick(idx)}
                      aria-label={`${idx + 1}`}
                      className={`aspect-square rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        isWinCell
                          ? 'bg-[#fff1f2] border-[#be123c]'
                          : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                      }`}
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
                  {t.playAgain}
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
              <dt className="text-[#5c5b57]">{t.gameWyr}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['would-you-rather'].drawsOrMatches} / {scores['would-you-rather'].roundsPlayed}
              </dd>
            </div>
            <div className="py-3 flex items-baseline justify-between">
              <dt className="text-[#5c5b57]">{t.gameMemory}</dt>
              <dd className="font-mono font-medium text-[#1c1c1a] tabular-nums">
                {scores['memory-match'].bestMoves || '—'}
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
