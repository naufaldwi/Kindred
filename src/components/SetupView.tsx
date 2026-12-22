import { useState } from 'react';
import { Globe, Lock } from 'lucide-react';
import type { CoupleRoom, PartnerPreferences, RelationshipType } from '../types';
import { LANGUAGE_OPTIONS, type LanguageCode, type TranslationDict } from '../i18n/translations';
import { formatShortDate } from '../utils/rules';

export type SetupFavoritesDraft = Pick<
  PartnerPreferences,
  'coffeeOrder' | 'comfortMeal' | 'flowersOrScent' | 'allergies' | 'sizes' | 'wishlist'
>;

interface SetupViewProps {
  room: CoupleRoom;
  role: 'a' | 'b';
  defaultName: string;
  initialFavorites?: SetupFavoritesDraft;
  lang: LanguageCode;
  t: TranslationDict;
  isSyncing: boolean;
  error: string | null;
  onChangeLang: (lang: LanguageCode) => void;
  onCompleteCreator: (payload: {
    partnerAName: string;
    partnerABirthday: string;
    relationshipType: RelationshipType;
    anniversaryDate: string;
    favorites: SetupFavoritesDraft;
  }) => Promise<void>;
  onCompletePartner: (payload: {
    partnerBName: string;
    partnerBBirthday: string;
    favorites: SetupFavoritesDraft;
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function SetupView({
  room,
  role,
  defaultName,
  initialFavorites,
  lang,
  t,
  isSyncing,
  error,
  onChangeLang,
  onCompleteCreator,
  onCompletePartner,
  onSignOut,
}: SetupViewProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const initialName = (role === 'a' ? room.partnerAName : room.partnerBName) || defaultName.split(' ')[0] || '';
  const [name, setName] = useState(initialName);
  const [birthday, setBirthday] = useState(role === 'a' ? room.partnerABirthday : room.partnerBBirthday);
  const [relType, setRelType] = useState<RelationshipType>(room.relationshipType || 'anniversary');
  const [startDate, setStartDate] = useState(room.anniversaryDate || '');
  const [favorites, setFavorites] = useState<SetupFavoritesDraft>({
    coffeeOrder: initialFavorites?.coffeeOrder || '',
    comfortMeal: initialFavorites?.comfortMeal || '',
    flowersOrScent: initialFavorites?.flowersOrScent || '',
    allergies: initialFavorites?.allergies || '',
    sizes: initialFavorites?.sizes || '',
    wishlist: initialFavorites?.wishlist || '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const relLabel = (type: RelationshipType) => {
    switch (type) {
      case 'dating': return t.relDating;
      case 'wedding': return t.relWedding;
      case 'custom': return t.relCustom;
      default: return t.relAnniversary;
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim().slice(0, 40);
    if (!cleanedName) {
      setFormError(t.setupErrorName);
      return;
    }
    if (role === 'a' && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      setFormError(t.setupErrorDate);
      return;
    }
    setFormError(null);
    setStep(2);
  };

  const handleFinish = async (useFavorites: boolean) => {
    const cleanedName = name.trim().slice(0, 40);
    const cleanedFavs: SetupFavoritesDraft = useFavorites
      ? {
          coffeeOrder: favorites.coffeeOrder.trim().slice(0, 120),
          comfortMeal: favorites.comfortMeal.trim().slice(0, 120),
          flowersOrScent: favorites.flowersOrScent.trim().slice(0, 120),
          allergies: favorites.allergies.trim().slice(0, 120),
          sizes: favorites.sizes.trim().slice(0, 120),
          wishlist: favorites.wishlist.trim().slice(0, 240),
        }
      : {
          coffeeOrder: '',
          comfortMeal: '',
          flowersOrScent: '',
          allergies: '',
          sizes: '',
          wishlist: '',
        };

    setFormError(null);
    if (role === 'a') {
      await onCompleteCreator({
        partnerAName: cleanedName,
        partnerABirthday: /^\d{4}-\d{2}-\d{2}$/.test(birthday) ? birthday : '',
        relationshipType: relType,
        anniversaryDate: startDate,
        favorites: cleanedFavs,
      });
    } else {
      await onCompletePartner({
        partnerBName: cleanedName,
        partnerBBirthday: /^\d{4}-\d{2}-\d{2}$/.test(birthday) ? birthday : '',
        favorites: cleanedFavs,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#1c1c1a] flex flex-col">
      <div className="w-full max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        <span className="font-display text-lg font-semibold tracking-tight">Kindred</span>
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-1.5 text-xs text-[#5c5b57]">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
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
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="text-xs font-medium text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
          >
            {t.signOut}
          </button>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white border border-[#e4e3dd] rounded-2xl p-7 md:p-8 space-y-5 animate-settle">
          {/* Calm 2-step indicator */}
          <div className="flex items-center gap-4 text-xs border-b border-[#e4e3dd] pb-3">
            <span className={`font-medium ${step === 1 ? 'text-[#be123c]' : 'text-[#5c5b57]'}`}>
              1 · {t.setupStepBasics}
            </span>
            <span className="text-[#d4d3cc]" aria-hidden="true">/</span>
            <span className={`font-medium ${step === 2 ? 'text-[#be123c]' : 'text-[#5c5b57]'}`}>
              2 · {t.setupStepFavorites}
            </span>
          </div>

          {step === 1 ? (
            <form onSubmit={handleNextStep} className="space-y-5">
              <div className="space-y-1.5">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1c1c1a]">
                  {role === 'a' ? t.setupCreatorTitle : t.setupPartnerTitle}
                </h1>
                <p className="text-sm text-[#5c5b57] leading-relaxed">
                  {role === 'a' ? t.setupCreatorSubtitle : t.setupPartnerSubtitle}
                </p>
              </div>

              {role === 'b' && (
                <div className="bg-[#f7f7f5] border border-[#e4e3dd] rounded-xl p-4 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-[#5c5b57]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.sharedDatesLockedNote}
                  </div>
                  <div className="text-[#1c1c1a] font-medium">
                    {relLabel(room.relationshipType)}:{' '}
                    <span className="font-mono tabular-nums">
                      {room.anniversaryDate ? formatShortDate(room.anniversaryDate) : '—'}
                    </span>
                  </div>
                  {room.partnerAName && (
                    <div className="text-[#5c5b57]">
                      {room.partnerAName}
                      {room.partnerABirthday ? ` · ${formatShortDate(room.partnerABirthday)}` : ''}
                    </div>
                  )}
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#5c5b57]">{t.yourName}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#5c5b57]">{t.yourBirthday}</span>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] tabular-nums"
                />
              </label>

              {role === 'a' && (
                <>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5c5b57]">{t.relationshipTypeLabel}</span>
                    <select
                      value={relType}
                      onChange={(e) => setRelType(e.target.value as RelationshipType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                    >
                      <option value="dating">{t.relDating}</option>
                      <option value="anniversary">{t.relAnniversary}</option>
                      <option value="wedding">{t.relWedding}</option>
                      <option value="custom">{t.relCustom}</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#5c5b57]">{t.startDateLabel}</span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] tabular-nums"
                    />
                  </label>
                </>
              )}

              {(formError || error) && (
                <p className="text-xs text-[#be123c]">{formError || error}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer"
              >
                {t.setupNextBtn}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleFinish(true);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1c1c1a]">
                  {t.setupFavTitle}
                </h1>
                <p className="text-sm text-[#5c5b57] leading-relaxed">
                  {t.setupFavSubtitle}
                </p>
              </div>

              <div className="space-y-3">
                {(
                  [
                    ['coffeeOrder', t.prefCoffee, 120],
                    ['comfortMeal', t.prefMeal, 120],
                    ['flowersOrScent', t.prefScent, 120],
                    ['allergies', t.prefAllergies, 120],
                    ['sizes', t.prefSizes, 120],
                    ['wishlist', t.prefWishlist, 240],
                  ] as const
                ).map(([key, label, maxLen]) => (
                  <label key={key} className="block space-y-1">
                    <span className="text-xs font-medium text-[#5c5b57]">{label}</span>
                    <input
                      type="text"
                      value={favorites[key]}
                      maxLength={maxLen}
                      onChange={(e) => setFavorites((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full px-3.5 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                    />
                  </label>
                ))}
              </div>

              {(formError || error) && (
                <p className="text-xs text-[#be123c]">{formError || error}</p>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="w-full py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer"
                >
                  {isSyncing ? '…' : t.finishSetup}
                </button>
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => setStep(1)}
                    className="text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
                  >
                    {t.setupBackBtn}
                  </button>
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => void handleFinish(false)}
                    className="text-[#5c5b57] hover:text-[#1c1c1a] underline underline-offset-4 cursor-pointer"
                  >
                    {t.setupSkipFavBtn}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
