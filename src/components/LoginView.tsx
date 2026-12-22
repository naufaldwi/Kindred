import { useState } from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS, type LanguageCode, type TranslationDict } from '../i18n/translations';
import { sanitizeInviteCode } from '../utils/rules';

interface LoginViewProps {
  t: TranslationDict;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  isSyncing: boolean;
  authError: string | null;
  onSignIn: (pendingCode?: string) => Promise<void>;
  onEnterDemo: () => void;
}

export function LoginView({
  t,
  lang,
  onChangeLang,
  isSyncing,
  authError,
  onSignIn,
  onEnterDemo,
}: LoginViewProps) {
  const [roomCode, setRoomCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeInviteCode(roomCode.trim());
    if (cleaned.length < 6) {
      setCodeError(t.invalidRoomCode);
      return;
    }
    setCodeError(null);
    await onSignIn(cleaned);
  };

  return (
    <div className="min-h-screen bg-[#f7f7f5] flex flex-col">
      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        <span className="font-display text-lg font-semibold tracking-tight text-[#1c1c1a]">Kindred</span>
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f0efe9] transition-colors cursor-pointer">
          <Globe className="w-3.5 h-3.5 text-[#5c5b57]" aria-hidden="true" />
          <span className="sr-only">{t.language}</span>
          <select
            aria-label={t.language}
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
            className="bg-transparent text-xs font-medium text-[#1c1c1a] focus:outline-none cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white border border-[#e4e3dd] rounded-2xl p-8 md:p-10 space-y-7 animate-settle">
          <div className="text-center space-y-2">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1c1c1a]">
              Kindred
            </h1>
            <p className="text-sm text-[#5c5b57]">{t.loginTagline}</p>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void onSignIn()}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSyncing ? '...' : t.continueGoogle}
            </button>

            <div className="flex items-center gap-3 text-xs text-[#7a7871]">
              <span className="h-px flex-1 bg-[#e4e3dd]" />
              <span>{t.orJoinPartner}</span>
              <span className="h-px flex-1 bg-[#e4e3dd]" />
            </div>

            <form onSubmit={(e) => void handleJoinSubmit(e)} className="space-y-2.5">
              <label htmlFor="entry-room-code" className="block text-xs font-medium text-[#1c1c1a]">
                {t.roomCodeLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="entry-room-code"
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(sanitizeInviteCode(e.target.value))}
                  placeholder={t.roomCodePlaceholder}
                  maxLength={16}
                  className="flex-1 px-3 py-2 text-sm font-mono uppercase tracking-wider bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                />
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.joinRoom}
                </button>
              </div>
              <p className="text-xs text-[#5c5b57]">{t.roomCodeHelp}</p>
              {codeError && <p className="text-xs text-[#be123c]">{codeError}</p>}
              {authError && <p className="text-xs text-[#be123c]">{authError}</p>}
            </form>
          </div>

          <div className="pt-5 border-t border-[#e4e3dd] text-center">
            <button
              type="button"
              onClick={onEnterDemo}
              className="text-sm font-medium text-[#be123c] hover:text-[#9f1239] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {t.tryLiveDemo}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
