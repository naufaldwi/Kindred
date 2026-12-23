import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, LogOut, Users, Wifi } from 'lucide-react';
import type { DuoGameSession, OnlineGameId } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  generatePlayCode,
  isValidPlayCode,
  normalizePlayCode,
} from '../utils/duoGames';
import {
  createDuoGameSession,
  deleteDuoGameSession,
  joinDuoGameSession,
  subscribeDuoGameSession,
  updateDuoGameSession,
} from '../lib/firebase';

const DEMO_GAME_STORAGE_PREFIX = 'kindred_play_demo_v1_';
const DEMO_GAME_CHANNEL_PREFIX = 'kindred_play_chan_v1_';

export interface OnlineGameController<TState extends object> {
  session: DuoGameSession<TState> | null;
  mySeat: 'A' | 'B' | null;
  busy: boolean;
  error: string | null;
  notice: string | null;
  joinInput: string;
  setJoinInput: (v: string) => void;
  hostSession: (initialState: TState) => Promise<void>;
  joinSession: () => Promise<void>;
  leaveSession: () => Promise<void>;
  commitState: (next: {
    status: DuoGameSession<TState>['status'];
    turn: 'A' | 'B';
    winner: 'A' | 'B' | 'draw' | null;
    state: TState;
  }) => Promise<void>;
  isMyTurn: boolean;
  connected: boolean;
}

export function useOnlineGameSession<TState extends object>(params: {
  gameId: OnlineGameId;
  active: boolean;
  userId: string | null;
  myName: string;
  myRole: 'a' | 'b';
  isDemo: boolean;
  t: TranslationDict;
  onRemoteUpdate?: (session: DuoGameSession<TState>) => void;
}): OnlineGameController<TState> {
  const { gameId, active, userId, myName, myRole, isDemo, t } = params;
  const isCloud = !isDemo && Boolean(userId);
  const effectiveUid = userId || `demo-${myRole}-${gameId}`;
  const safeName = (myName.trim() || 'Partner').slice(0, 40);

  const [session, setSession] = useState<DuoGameSession<TState> | null>(null);
  const [mySeat, setMySeat] = useState<'A' | 'B' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [joinInput, setJoinInput] = useState('');
  const chanRef = useRef<BroadcastChannel | null>(null);
  const onRemoteRef = useRef(params.onRemoteUpdate);
  onRemoteRef.current = params.onRemoteUpdate;

  const persistDemo = useCallback((next: DuoGameSession<TState>) => {
    try {
      window.localStorage.setItem(`${DEMO_GAME_STORAGE_PREFIX}${next.code}`, JSON.stringify(next));
      chanRef.current?.postMessage({ type: 'session', session: next });
    } catch {
      // ignore storage quota errors
    }
  }, []);

  // Subscribe to active online game session
  useEffect(() => {
    if (!active || !session?.code) return;
    const code = session.code;

    if (isCloud) {
      const unsub = subscribeDuoGameSession<TState>(
        code,
        (next) => {
          if (!next) {
            setNotice(t.onlineSessionEnded);
            setSession(null);
            setMySeat(null);
            return;
          }
          setSession(next);
          onRemoteRef.current?.(next);
        },
        (err) => {
          setError(err instanceof Error ? err.message : 'Sync error');
        }
      );
      return unsub;
    }

    if (typeof BroadcastChannel !== 'undefined') {
      const chan = new BroadcastChannel(`${DEMO_GAME_CHANNEL_PREFIX}${code}`);
      chanRef.current = chan;
      chan.onmessage = (event: MessageEvent) => {
        const msg = event.data as
          | { type: 'session'; session: DuoGameSession<TState> }
          | { type: 'end' };
        if (msg.type === 'session') {
          setSession(msg.session);
          onRemoteRef.current?.(msg.session);
        } else if (msg.type === 'end') {
          setNotice(t.onlineSessionEnded);
          setSession(null);
          setMySeat(null);
        }
      };
      return () => {
        chan.close();
        chanRef.current = null;
      };
    }
    return undefined;
  }, [active, session?.code, isCloud, t.onlineSessionEnded]);

  // Clean up local BroadcastChannel if user toggles away from online mode
  useEffect(() => {
    if (!active && session) {
      if (chanRef.current) {
        chanRef.current.close();
        chanRef.current = null;
      }
      setSession(null);
      setMySeat(null);
      setError(null);
    }
  }, [active, session]);

  const hostSession = async (initialState: TState) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (isCloud && userId) {
        const created = await createDuoGameSession<TState>({
          gameId,
          hostId: userId,
          hostName: safeName,
          hostRole: myRole,
          initialState,
        });
        setSession(created);
        setMySeat('A');
      } else {
        const code = generatePlayCode();
        const created: DuoGameSession<TState> = {
          code,
          gameId,
          hostId: effectiveUid,
          hostName: safeName,
          hostRole: 'a',
          guestId: '',
          guestName: '',
          guestRole: 'b',
          status: 'waiting',
          turn: 'A',
          winner: null,
          moveNonce: 0,
          state: initialState,
        };
        setSession(created);
        setMySeat('A');
        persistDemo(created);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create match.');
    } finally {
      setBusy(false);
    }
  };

  const joinSession = async () => {
    setError(null);
    setNotice(null);
    const normalized = normalizePlayCode(joinInput);
    if (!isValidPlayCode(normalized)) {
      setError(t.duoErrInvalid);
      return;
    }
    setBusy(true);
    try {
      if (isCloud && userId) {
        const { session: joined, seat } = await joinDuoGameSession<TState>({
          rawCode: normalized,
          expectedGameId: gameId,
          userId,
          userName: safeName,
          userRole: myRole,
        });
        setSession(joined);
        setMySeat(seat);
        setJoinInput('');
        onRemoteRef.current?.(joined);
      } else {
        const raw = window.localStorage.getItem(`${DEMO_GAME_STORAGE_PREFIX}${normalized}`);
        if (!raw) {
          setError(t.duoErrNotFound);
          return;
        }
        const parsed = JSON.parse(raw) as DuoGameSession<TState>;
        if (parsed.gameId !== gameId) {
          setError(t.onlineWrongGame);
          return;
        }
        const joined: DuoGameSession<TState> = {
          ...parsed,
          guestId: 'demo-guest-tab',
          guestName: 'Partner',
          guestRole: parsed.hostRole === 'a' ? 'b' : 'a',
          status: 'playing',
        };
        setSession(joined);
        setMySeat('B');
        persistDemo(joined);
        setJoinInput('');
        onRemoteRef.current?.(joined);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'INVALID_CODE') setError(t.duoErrInvalid);
      else if (msg === 'NOT_FOUND') setError(t.duoErrNotFound);
      else if (msg === 'SESSION_FULL') setError(t.duoErrFull);
      else if (msg === 'WRONG_GAME') setError(t.onlineWrongGame);
      else setError(msg || 'Could not join match.');
    } finally {
      setBusy(false);
    }
  };

  const leaveSession = async () => {
    const cur = session;
    if (cur && mySeat === 'A') {
      if (isCloud) {
        try {
          await deleteDuoGameSession(cur.code);
        } catch {
          // ignore cleanup error
        }
      } else {
        chanRef.current?.postMessage({ type: 'end' });
        try {
          window.localStorage.removeItem(`${DEMO_GAME_STORAGE_PREFIX}${cur.code}`);
        } catch {
          // ignore
        }
      }
    }
    setSession(null);
    setMySeat(null);
    setError(null);
  };

  const commitState = async (next: {
    status: DuoGameSession<TState>['status'];
    turn: 'A' | 'B';
    winner: 'A' | 'B' | 'draw' | null;
    state: TState;
  }) => {
    if (!session) return;
    const nextNonce = session.moveNonce + 1;
    const optimistic: DuoGameSession<TState> = {
      ...session,
      status: next.status,
      turn: next.turn,
      winner: next.winner,
      moveNonce: nextNonce,
      state: next.state,
    };
    setSession(optimistic);
    setError(null);
    try {
      if (isCloud) {
        await updateDuoGameSession<TState>(session.code, {
          status: next.status,
          turn: next.turn,
          winner: next.winner,
          moveNonce: nextNonce,
          state: next.state,
        });
      } else {
        persistDemo(optimistic);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    }
  };

  const connected = Boolean(session && session.guestId);
  const isMyTurn = Boolean(session && mySeat && connected && session.status === 'playing' && session.turn === mySeat && !session.winner);

  return {
    session,
    mySeat,
    busy,
    error,
    notice,
    joinInput,
    setJoinInput,
    hostSession,
    joinSession,
    leaveSession,
    commitState,
    isMyTurn,
    connected,
  };
}

interface OnlineGameLobbyProps<TState extends object> {
  controller: OnlineGameController<TState>;
  isDemo: boolean;
  t: TranslationDict;
  onCreateInitialState: () => TState;
}

export function OnlineGameLobby<TState extends object>({
  controller,
  isDemo,
  t,
  onCreateInitialState,
}: OnlineGameLobbyProps<TState>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!controller.session?.code) return;
    try {
      await navigator.clipboard.writeText(controller.session.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  if (controller.session) {
    return (
      <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs text-[#5c5b57]">
              <Wifi className={`w-3.5 h-3.5 ${controller.connected ? 'text-[#3f6212]' : 'text-[#be123c]'}`} />
              <span className="font-medium text-[#1c1c1a]">
                {controller.connected ? t.onlineConnected : t.onlineWaitingPartner}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-semibold tracking-wider text-[#1c1c1a]">
                {controller.session.code}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-md hover:bg-[#eae9e3] cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-[#3f6212]" /> : <Copy className="w-3 h-3" />}
                {copied ? t.copied : t.copyCode}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void controller.leaveSession()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5c5b57] bg-white border border-[#e4e3dd] rounded-lg hover:text-[#1c1c1a] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.onlineLeaveBtn}
          </button>
        </div>

        <div className="text-xs text-[#5c5b57] flex flex-wrap items-center gap-2">
          <span>
            {controller.session.hostName}
            <span aria-hidden="true" className="mx-1.5">vs</span>
            {controller.session.guestName || t.waitingForPartner}
          </span>
          {controller.connected && !controller.session.winner && (
            <>
              <span aria-hidden="true">·</span>
              <span className={controller.isMyTurn ? 'font-medium text-[#be123c]' : 'text-[#5c5b57]'}>
                {controller.isMyTurn ? t.onlineYourTurn : t.onlineWaitingMove}
              </span>
            </>
          )}
        </div>
        {controller.error && <p className="text-xs text-[#be123c]">{controller.error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-xl p-4 space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1c1c1a]">{t.onlineHostTitle}</h3>
            <p className="text-xs text-[#5c5b57] mt-1 leading-relaxed">{t.onlineHostDesc}</p>
          </div>
          <button
            type="button"
            disabled={controller.busy}
            onClick={() => void controller.hostSession(onCreateInitialState())}
            className="w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {t.onlineCreateBtn}
          </button>
        </div>

        <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-xl p-4 space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1c1c1a]">{t.onlineJoinTitle}</h3>
            <p className="text-xs text-[#5c5b57] mt-1 leading-relaxed">{t.onlineJoinDesc}</p>
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void controller.joinSession();
            }}
          >
            <input
              type="text"
              value={controller.joinInput}
              onChange={(e) => controller.setJoinInput(e.target.value.toUpperCase())}
              placeholder={t.onlineCodePlaceholder}
              aria-label={t.onlineJoinTitle}
              maxLength={11}
              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-white border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
            />
            <button
              type="submit"
              disabled={controller.busy || !controller.joinInput.trim()}
              className="px-3.5 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {t.onlineJoinBtn}
            </button>
          </form>
        </div>
      </div>

      {isDemo && <p className="text-[11px] text-[#5c5b57]">{t.onlineDemoHint}</p>}
      {controller.notice && <p className="text-xs text-[#5c5b57]">{controller.notice}</p>}
      {controller.error && <p className="text-xs text-[#be123c]">{controller.error}</p>}
    </div>
  );
}
