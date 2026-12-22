import { useEffect, useState } from 'react';
import { Check, Copy, Globe, Lock, LogOut, X } from 'lucide-react';
import type { CoupleRoom } from '../types';
import { LANGUAGE_OPTIONS, type LanguageCode, type TranslationDict } from '../i18n/translations';
import { sanitizeInviteCode } from '../utils/rules';

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: CoupleRoom;
  myRole: 'a' | 'b';
  userEmail: string | null;
  isDemo: boolean;
  isSyncing: boolean;
  authError: string | null;
  lang: LanguageCode;
  t: TranslationDict;
  onChangeLang: (lang: LanguageCode) => void;
  onSignIn: (pendingCode?: string) => Promise<void>;
  onJoinRoomCode: (code: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onExitDemo: () => void;
  onUpdateRoomDetails: (patch: Partial<CoupleRoom>) => void;
  onResetRoom?: () => Promise<void>;
}

export function RoomModal({
  isOpen,
  onClose,
  room,
  myRole,
  userEmail,
  isDemo,
  isSyncing,
  authError,
  lang,
  t,
  onChangeLang,
  onSignIn,
  onJoinRoomCode,
  onSignOut,
  onExitDemo,
  onUpdateRoomDetails,
  onResetRoom,
}: RoomModalProps) {
  const myCurrentName = myRole === 'a' ? room.partnerAName : room.partnerBName;
  const partnerCurrentName = myRole === 'a' ? room.partnerBName : room.partnerAName;
  const myCurrentBirthday = myRole === 'a' ? room.partnerABirthday : room.partnerBBirthday;

  const [myName, setMyName] = useState(myCurrentName);
  const [myBirthday, setMyBirthday] = useState(myCurrentBirthday);
  const [anniversaryDate, setAnniversaryDate] = useState(room.anniversaryDate);
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    setMyName(myCurrentName);
    setMyBirthday(myCurrentBirthday);
    setAnniversaryDate(room.anniversaryDate);
  }, [myCurrentName, myCurrentBirthday, room.anniversaryDate, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(room.inviteCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = myName.trim().slice(0, 40);
    if (!cleaned) {
      setFormError(t.errEnterYourName);
      return;
    }
    if (myRole === 'a' && anniversaryDate && !/^\d{4}-\d{2}-\d{2}$/.test(anniversaryDate)) {
      setFormError(t.errPickValidDate);
      return;
    }
    setFormError(null);
    const nextA = myRole === 'a' ? cleaned : room.partnerAName;
    const nextB = myRole === 'b' ? cleaned : room.partnerBName;
    const nextRoomName = [nextA, nextB].filter(Boolean).join(' & ').slice(0, 80) || cleaned;

    if (myRole === 'a') {
      onUpdateRoomDetails({
        partnerAName: cleaned,
        partnerABirthday: /^\d{4}-\d{2}-\d{2}$/.test(myBirthday) ? myBirthday : '',
        ...(anniversaryDate ? { anniversaryDate } : {}),
        name: nextRoomName,
      });
    } else {
      onUpdateRoomDetails({
        partnerBName: cleaned,
        partnerBBirthday: /^\d{4}-\d{2}-\d{2}$/.test(myBirthday) ? myBirthday : '',
        name: nextRoomName,
      });
    }
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeInviteCode(joinCode.trim());
    if (cleaned.length < 6) {
      setJoinError(t.invalidRoomCode);
      return;
    }
    setJoinError(null);
    if (userEmail) {
      await onJoinRoomCode(cleaned);
      setJoinCode('');
    } else {
      await onSignIn(cleaned);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white border border-[#e4e3dd] rounded-2xl p-6 md:p-8 space-y-6 animate-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="room-modal-title" className="font-display text-2xl font-semibold text-[#1c1c1a]">
              {t.roomSettingsTitle}
            </h2>
            <p className="mt-1 text-sm text-[#5c5b57]">
              {userEmail ? `${t.roomModalSubCloud} ${userEmail}` : t.roomModalSubLocal}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[#5c5b57] hover:text-[#1c1c1a] hover:bg-[#f7f7f5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shareable Room Code */}
        <div className="flex items-center justify-between gap-3 py-3 border-y border-[#e4e3dd]">
          <div>
            <div className="text-xs text-[#5c5b57]">{t.yourRoomCode}</div>
            <div className="font-mono text-base font-medium text-[#1c1c1a] tracking-wide tabular-nums">
              {room.inviteCode}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#3f6212]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.copied : t.copyCode}
          </button>
        </div>

        {/* Join Partner Room by Code */}
        <form onSubmit={(e) => void handleJoinSubmit(e)} className="space-y-2">
          <label htmlFor="modal-join-room-code" className="block text-xs font-medium text-[#1c1c1a]">
            {t.joinDifferentRoom}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="modal-join-room-code"
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(sanitizeInviteCode(e.target.value))}
              placeholder={t.roomCodePlaceholder}
              maxLength={16}
              className="flex-1 px-3 py-2 text-sm font-mono uppercase tracking-wider bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
            />
            <button
              type="submit"
              disabled={isSyncing}
              className="px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {t.joinRoom}
            </button>
          </div>
          {!userEmail && <p className="text-xs text-[#5c5b57]">{t.signInToJoinHint}</p>}
          {joinError && <p className="text-xs text-[#be123c]">{joinError}</p>}
        </form>

        {/* Self-only Name & Birthday + Partner Read-Only Lock */}
        <form onSubmit={handleSave} className="space-y-4 pt-3 border-t border-[#e4e3dd]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#5c5b57]">{t.yourName}</span>
              <input
                type="text"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                maxLength={40}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>

            <div className="block space-y-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5c5b57]">
                <Lock className="w-3 h-3" aria-hidden="true" />
                {myRole === 'a' ? t.partnerBName : t.partnerAName}
              </span>
              <div className="w-full px-3 py-2 text-sm bg-[#eae9e3]/60 border border-[#e4e3dd] rounded-lg text-[#5c5b57]">
                {partnerCurrentName || t.waitingForPartner}
              </div>
              <p className="text-[11px] text-[#5c5b57]">{t.partnerLocksTheirName}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#5c5b57]">{t.yourBirthday}</span>
              <input
                type="date"
                value={myBirthday}
                onChange={(e) => setMyBirthday(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] tabular-nums"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5c5b57]">
                {myRole === 'b' && <Lock className="w-3 h-3" aria-hidden="true" />}
                {t.anniversaryDate}
              </span>
              <input
                type="date"
                value={anniversaryDate}
                disabled={myRole === 'b'}
                onChange={(e) => setAnniversaryDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] tabular-nums disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </label>
          </div>

          {formError && <p className="text-xs text-[#be123c]">{formError}</p>}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] transition-colors cursor-pointer"
            >
              {t.saveRoomDetails}
            </button>
            {savedMsg && <span className="text-xs font-medium text-[#3f6212]">{t.saved}</span>}
          </div>
        </form>

        {/* Language & Auth Actions */}
        <div className="pt-4 border-t border-[#e4e3dd] flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#5c5b57]">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.language}</span>
            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              className="px-2 py-1 text-xs font-medium text-[#1c1c1a] bg-[#f7f7f5] border border-[#e4e3dd] rounded-md cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-2">
            {userEmail ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.signOut}
              </button>
            ) : (
              <>
                {isDemo && (
                  <button
                    type="button"
                    onClick={onExitDemo}
                    className="px-3 py-2 text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
                  >
                    {t.exitDemo}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => void onSignIn()}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-60 cursor-pointer"
                >
                  {isSyncing ? '…' : t.continueGoogle}
                </button>
              </>
            )}
          </div>
        </div>
        {userEmail && !isDemo && onResetRoom && (
          <div className="pt-4 border-t border-[#e4e3dd] space-y-2">
            <div className="text-xs font-medium text-[#1c1c1a]">{t.resetRoomTitle}</div>
            <p className="text-xs text-[#5c5b57] leading-relaxed">{t.resetRoomHint}</p>
            {!confirmReset ? (
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => setConfirmReset(true)}
                  className="px-3 py-1.5 text-xs font-medium text-[#be123c] border border-[#fecdd3] bg-[#fff1f2] rounded-lg hover:bg-[#ffe4e6] cursor-pointer disabled:opacity-60"
                >
                  {t.resetRoomBtn}
                </button>
                {resetDone && <span className="text-xs font-medium text-[#3f6212]">{t.resetRoomDone}</span>}
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => {
                    void onResetRoom().then(() => {
                      setConfirmReset(false);
                      setResetDone(true);
                      window.setTimeout(() => setResetDone(false), 2500);
                    });
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer disabled:opacity-60"
                >
                  {isSyncing ? '…' : t.resetRoomConfirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </div>
        )}
        {authError && <p className="text-xs text-[#be123c]">{authError}</p>}
      </div>
    </div>
  );
}
