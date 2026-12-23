import { useEffect, useState } from 'react';
import {
  Droplets,
  Gamepad2,
  Heart,
  Moon,
  Pencil,
  Sparkles,
  Utensils,
  Check,
  X,
} from 'lucide-react';
import type { CoupleRoom, PetActionType, PetMood, PetSpecies, PetStage, SharedPet } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  PET_ACTION_EFFECTS,
  PET_ACTION_LIST,
  PET_SPECIES_LIST,
  computeDecayedPetStats,
  computePetCareComparison,
} from '../utils/pet';
import { todayIso } from '../utils/rules';
import { playChime, playTone } from '../utils/sound';

interface PetAvatarProps {
  species: PetSpecies;
  mood: PetMood;
  stage?: PetStage;
  size?: 'sm' | 'md' | 'lg';
  hop?: boolean;
}

const SPECIES_COLORS: Record<PetSpecies, { fur: string; belly: string; earInner: string; accent: string }> = {
  cat: { fur: '#f4efe6', belly: '#ffffff', earInner: '#fecdd3', accent: '#d6cfc2' },
  bunny: { fur: '#f8f5f2', belly: '#ffffff', earInner: '#fde2e4', accent: '#e5ddd5' },
  shiba: { fur: '#e8b982', belly: '#fff7ed', earInner: '#f5d0a9', accent: '#c98e4e' },
  frog: { fur: '#a3c985', belly: '#eef6e6', earInner: '#8ab56b', accent: '#6d9150' },
};

export function PetAvatar({ species, mood, stage = 'baby', size = 'lg', hop = false }: PetAvatarProps) {
  const c = SPECIES_COLORS[species];
  const dim = size === 'sm' ? 'w-12 h-12' : size === 'md' ? 'w-20 h-20' : 'w-44 h-44';
  const showBlush = mood === 'ecstatic' || mood === 'happy';
  const isSleepy = mood === 'sleepy';
  const isSad = mood === 'sad';
  const isHungry = mood === 'hungry';
  const isEcstatic = mood === 'ecstatic';

  return (
    <div className={`${dim} relative flex items-center justify-center select-none ${hop ? '-translate-y-2 scale-105' : ''} transition-transform duration-300`}>
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Soft floor shadow */}
        <ellipse cx="60" cy="106" rx="28" ry="6" fill="#1c1c1a" fillOpacity="0.08" />

        {/* Stage accessory: Thriving crown or Baby sprout */}
        {stage === 'thriving' && (
          <g transform="translate(46, 12)">
            <path d="M2 16 L4 4 L14 11 L24 4 L26 16 Z" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="14" cy="12" r="1.8" fill="#be123c" />
          </g>
        )}
        {stage === 'baby' && species !== 'frog' && (
          <g transform="translate(60, 26)">
            <path d="M0 4 Q0 -4 6 -8" stroke="#3f6212" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <ellipse cx="7" cy="-9" rx="5" ry="2.8" transform="rotate(-20 7 -9)" fill="#65a30d" />
          </g>
        )}

        {/* Ears / top silhouette */}
        {species === 'bunny' && (
          <g>
            <ellipse cx="44" cy="28" rx="9" ry="22" transform="rotate(-8 44 28)" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />
            <ellipse cx="44" cy="30" rx="4.5" ry="14" transform="rotate(-8 44 30)" fill={c.earInner} />
            <ellipse cx="76" cy="28" rx="9" ry="22" transform="rotate(8 76 28)" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />
            <ellipse cx="76" cy="30" rx="4.5" ry="14" transform="rotate(8 76 30)" fill={c.earInner} />
          </g>
        )}
        {species === 'cat' && (
          <g>
            <path d="M28 50 L26 24 L48 36 Z" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M32 45 L31 30 L44 37 Z" fill={c.earInner} />
            <path d="M92 50 L94 24 L72 36 Z" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M88 45 L89 30 L76 37 Z" fill={c.earInner} />
          </g>
        )}
        {species === 'shiba' && (
          <g>
            <path d="M26 52 L22 25 L49 36 Z" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M31 46 L29 32 L43 38 Z" fill={c.belly} />
            <path d="M94 52 L98 25 L71 36 Z" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M89 46 L91 32 L77 38 Z" fill={c.belly} />
          </g>
        )}
        {species === 'frog' && (
          <g>
            <circle cx="40" cy="38" r="12" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />
            <circle cx="80" cy="38" r="12" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />
          </g>
        )}

        {/* Body */}
        <ellipse cx="60" cy="84" rx="28" ry="20" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />
        <ellipse cx="60" cy="88" rx="17" ry="12" fill={c.belly} />

        {/* Paws */}
        <ellipse cx="42" cy="100" rx="8" ry="5" fill={c.fur} stroke="#1c1c1a" strokeWidth="2" />
        <ellipse cx="78" cy="100" rx="8" ry="5" fill={c.fur} stroke="#1c1c1a" strokeWidth="2" />

        {/* Head */}
        <ellipse cx="60" cy="58" rx="34" ry="27" fill={c.fur} stroke="#1c1c1a" strokeWidth="2.2" />

        {/* Species markings */}
        {species === 'shiba' && (
          <g>
            <ellipse cx="60" cy="67" rx="25" ry="15" fill={c.belly} />
            <ellipse cx="45" cy="46" rx="4.5" ry="2.6" fill={c.belly} />
            <ellipse cx="75" cy="46" rx="4.5" ry="2.6" fill={c.belly} />
          </g>
        )}
        {species === 'cat' && (
          <g stroke={c.accent} strokeWidth="2" strokeLinecap="round">
            <line x1="53" y1="36" x2="54" y2="42" />
            <line x1="60" y1="35" x2="60" y2="41" />
            <line x1="67" y1="36" x2="66" y2="42" />
          </g>
        )}

        {/* Stage collar for young/adult/thriving */}
        {(stage === 'young' || stage === 'adult' || stage === 'thriving') && (
          <g>
            <path d="M36 78 Q60 88 84 78" stroke="#be123c" strokeWidth="5" fill="none" strokeLinecap="round" />
            {(stage === 'adult' || stage === 'thriving') && (
              <circle cx="60" cy="84" r="4.5" fill="#eab308" stroke="#1c1c1a" strokeWidth="1.4" />
            )}
          </g>
        )}

        {/* Cheeks */}
        {showBlush && (
          <g fill="#fb7185" fillOpacity="0.45">
            <ellipse cx="38" cy="64" rx="5.5" ry="3.2" />
            <ellipse cx="82" cy="64" rx="5.5" ry="3.2" />
          </g>
        )}

        {/* Eyes */}
        {isSleepy ? (
          <g stroke="#1c1c1a" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M40 57 Q45 62 50 57" />
            <path d="M70 57 Q75 62 80 57" />
          </g>
        ) : isEcstatic ? (
          <g stroke="#1c1c1a" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M40 57 Q45 50 50 57" />
            <path d="M70 57 Q75 50 80 57" />
          </g>
        ) : (
          <g>
            <circle cx="45" cy={species === 'frog' ? 40 : 56} r="4" fill="#1c1c1a" />
            <circle cx="75" cy={species === 'frog' ? 40 : 56} r="4" fill="#1c1c1a" />
            <circle cx="46.4" cy={species === 'frog' ? 38.6 : 54.6} r="1.4" fill="#ffffff" />
            <circle cx="76.4" cy={species === 'frog' ? 38.6 : 54.6} r="1.4" fill="#ffffff" />
          </g>
        )}

        {/* Nose */}
        {species !== 'frog' && (
          <ellipse
            cx="60"
            cy="61"
            rx="3.2"
            ry="2.2"
            fill={species === 'bunny' ? '#fb7185' : '#1c1c1a'}
          />
        )}

        {/* Mouth */}
        {isSad ? (
          <path d="M53 71 Q60 66 67 71" stroke="#1c1c1a" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : isHungry ? (
          <ellipse cx="60" cy="69" rx="4" ry="3.4" fill="#be123c" fillOpacity="0.85" stroke="#1c1c1a" strokeWidth="1.6" />
        ) : isEcstatic ? (
          <path d="M52 66 Q60 76 68 66" stroke="#1c1c1a" strokeWidth="2.2" fill="#fda4af" strokeLinecap="round" />
        ) : (
          <path d="M53 67 Q57 71 60 67 Q63 71 67 67" stroke="#1c1c1a" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}

        {/* Floating mood badges */}
        {isEcstatic && size === 'lg' && (
          <g fill="#be123c">
            <path d="M98 30 c-2-3-6-1-6 2.5 0 2.5 6 6.5 6 6.5 s6-4 6-6.5 c0-3.5-4-5.5-6-2.5z" />
            <path d="M22 38 c-1.5-2.2-4.5-.8-4.5 1.8 0 1.8 4.5 4.8 4.5 4.8 s4.5-3 4.5-4.8 c0-2.6-3-4-4.5-1.8z" fillOpacity="0.7" />
          </g>
        )}
        {isSleepy && size === 'lg' && (
          <text x="86" y="34" fill="#5c5b57" fontSize="14" fontFamily="monospace" fontWeight="600">
            zZ
          </text>
        )}
      </svg>
    </div>
  );
}

interface PetViewProps {
  pet: SharedPet | null | undefined;
  room: CoupleRoom;
  myRole: 'a' | 'b';
  isDemo: boolean;
  t: TranslationDict;
  onAdoptPet: (name: string, species: PetSpecies) => void;
  onCarePet: (action: PetActionType, actorRole: 'a' | 'b') => void;
  onRenamePet: (name: string) => void;
}

function formatRelativeTime(atMs: number, nowMs: number, t: TranslationDict): string {
  const diffMin = Math.max(0, Math.floor((nowMs - atMs) / 60000));
  if (diffMin < 1) return t.petJustNow;
  if (diffMin < 60) return `${diffMin}${t.petMinutesAgo}`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}${t.petHoursAgo}`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}${t.petDaysAgo}`;
}

export function PetView({
  pet,
  room,
  myRole,
  isDemo,
  t,
  onAdoptPet,
  onCarePet,
  onRenamePet,
}: PetViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [adoptName, setAdoptName] = useState('Mochi');
  const [adoptSpecies, setAdoptSpecies] = useState<PetSpecies>('shiba');
  const [demoActor, setDemoActor] = useState<'a' | 'b'>(myRole);
  const [hop, setHop] = useState(false);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const nameA = room.partnerAName || 'A';
  const nameB = room.partnerBName || t.waitingForPartner;
  const activeActorRole: 'a' | 'b' = isDemo ? demoActor : myRole;

  const speciesLabel = (s: PetSpecies) => {
    switch (s) {
      case 'cat': return t.petSpeciesCat;
      case 'bunny': return t.petSpeciesBunny;
      case 'shiba': return t.petSpeciesShiba;
      case 'frog': return t.petSpeciesFrog;
    }
  };

  const moodLabel = (m: PetMood) => {
    switch (m) {
      case 'ecstatic': return t.petMoodEcstatic;
      case 'happy': return t.petMoodHappy;
      case 'okay': return t.petMoodOkay;
      case 'hungry': return t.petMoodHungry;
      case 'sleepy': return t.petMoodSleepy;
      case 'sad': return t.petMoodSad;
    }
  };

  const stageLabel = (s: PetStage) => {
    switch (s) {
      case 'baby': return t.petStageBaby;
      case 'young': return t.petStageYoung;
      case 'adult': return t.petStageAdult;
      case 'thriving': return t.petStageThriving;
    }
  };

  const actionMeta: Record<PetActionType, { label: string; icon: typeof Utensils }> = {
    feed: { label: t.petActionFeed, icon: Utensils },
    play: { label: t.petActionPlay, icon: Gamepad2 },
    clean: { label: t.petActionClean, icon: Droplets },
    sleep: { label: t.petActionSleep, icon: Moon },
    treat: { label: t.petActionTreat, icon: Sparkles },
  };

  // --- Adoption Flow (blank-slate rooms) ---
  if (!pet) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-settle" data-testid="pet-adopt-view">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.petAdoptTitle}
          </h1>
          <p className="text-sm text-[#5c5b57]">{t.petAdoptSubtitle}</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            playChime(true);
            onAdoptPet(adoptName.trim() || 'Mochi', adoptSpecies);
          }}
          className="bg-white border border-[#e4e3dd] rounded-2xl p-6 md:p-8 space-y-6"
        >
          <div className="space-y-3">
            <span className="text-xs font-medium text-[#5c5b57]">{t.petSpeciesLabel}</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PET_SPECIES_LIST.map((sp) => {
                const selected = adoptSpecies === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => {
                      playTone(480, 60, 'sine', 0.04, true);
                      setAdoptSpecies(sp);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#fff1f2] border-[#be123c]'
                        : 'bg-[#f7f7f5] border-[#e4e3dd] hover:border-[#1c1c1a]'
                    }`}
                  >
                    <PetAvatar species={sp} mood="happy" stage="baby" size="md" />
                    <span className="text-xs font-medium text-[#1c1c1a]">{speciesLabel(sp)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#5c5b57]">{t.petNameLabel}</span>
            <input
              type="text"
              maxLength={24}
              value={adoptName}
              onChange={(e) => setAdoptName(e.target.value)}
              placeholder={t.petNamePlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
            />
          </label>

          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {t.petAdoptBtn}
          </button>
        </form>
      </div>
    );
  }

  const stats = computeDecayedPetStats(pet, nowMs);
  const today = todayIso();
  const care = computePetCareComparison(pet, today);

  const handleAction = (action: PetActionType) => {
    const fx = PET_ACTION_EFFECTS[action];
    playTone(action === 'treat' ? 620 : 490, 75, 'triangle', 0.045, true);
    onCarePet(action, activeActorRole);
    setNowMs(Date.now());
    setHop(true);
    setFeedbackText(`+${fx.carePoints} ${t.petTotalPts}`);
    window.setTimeout(() => setHop(false), 320);
    window.setTimeout(() => setFeedbackText(null), 1600);
  };

  const leaderHeadline =
    care.leader === 'none'
      ? t.petLeaderNone
      : care.leader === 'tie'
      ? t.petLeaderTie
      : `${care.leader === 'a' ? nameA : nameB} ${t.petLeadsSuffix}`;

  const statRows = [
    { key: 'hunger', label: t.petStatHunger, val: stats.hunger, color: 'bg-[#be123c]' },
    { key: 'happiness', label: t.petStatHappiness, val: stats.happiness, color: 'bg-[#eab308]' },
    { key: 'clean', label: t.petStatClean, val: stats.cleanliness, color: 'bg-[#0284c7]' },
    { key: 'energy', label: t.petStatEnergy, val: stats.energy, color: 'bg-[#3f6212]' },
  ];

  return (
    <div className="space-y-8 animate-settle" data-testid="pet-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.petTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#5c5b57]">{t.petSubtitle}</p>
        </div>

        {isDemo && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs text-[#5c5b57]">{t.petSwitchDemoActor}</span>
            <div className="flex items-center gap-1 p-1 bg-[#eae9e3] rounded-lg">
              <button
                type="button"
                onClick={() => setDemoActor('a')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  demoActor === 'a' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                }`}
              >
                {nameA}
              </button>
              <button
                type="button"
                onClick={() => setDemoActor('b')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  demoActor === 'b' ? 'bg-white text-[#be123c] shadow-xs' : 'text-[#5c5b57]'
                }`}
              >
                {nameB}
              </button>
            </div>
          </div>
        )}
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Companion Stage + Care Controls */}
        <div className="lg:col-span-7 bg-white border border-[#e4e3dd] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              {editingName ? (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = nameDraft.trim().slice(0, 24);
                    if (trimmed) onRenamePet(trimmed);
                    setEditingName(false);
                  }}
                >
                  <input
                    type="text"
                    autoFocus
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    aria-label={t.petNameLabel}
                    className="px-2.5 py-1 text-lg font-display font-semibold bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
                  />
                  <button
                    type="submit"
                    aria-label={t.petSaveNameBtn}
                    className="p-1.5 text-white bg-[#1c1c1a] rounded-lg cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.cancel}
                    onClick={() => setEditingName(false)}
                    className="p-1.5 text-[#5c5b57] border border-[#e4e3dd] rounded-lg cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-semibold text-[#1c1c1a]">{pet.name}</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(pet.name);
                      setEditingName(true);
                    }}
                    aria-label={t.petRenameBtn}
                    className="p-1 text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <p className="text-xs text-[#5c5b57] tabular-nums">
                {speciesLabel(pet.species)}
                <span aria-hidden="true" className="mx-2">·</span>
                {t.petMoodLabel}: <span className="font-medium text-[#1c1c1a]">{moodLabel(stats.mood)}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                {t.petLevelLabel} {stats.level} ({stageLabel(stats.stage)})
              </p>
            </div>

            <div className="text-right font-mono tabular-nums shrink-0">
              <div className="text-2xl font-medium text-[#1c1c1a]">{stats.overallHealth}%</div>
              <div className="text-[11px] text-[#5c5b57]">
                {stats.xpInLevel}/{stats.xpForNextLevel} XP
              </div>
            </div>
          </div>

          {/* Cozy Companion Stage */}
          <div className="relative bg-[#f7f7f5] border border-[#e4e3dd] rounded-2xl py-8 flex flex-col items-center justify-center min-h-[220px]">
            {feedbackText && (
              <div className="absolute top-4 right-5 font-mono text-xs font-semibold text-[#3f6212] animate-settle">
                {feedbackText}
              </div>
            )}
            <PetAvatar species={pet.species} mood={stats.mood} stage={stats.stage} size="lg" hop={hop} />
            <div className="mt-4 w-48 h-1.5 bg-[#e4e3dd] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#be123c] rounded-full transition-all duration-500"
                style={{ width: `${Math.round((stats.xpInLevel / stats.xpForNextLevel) * 100)}%` }}
              />
            </div>
          </div>

          {/* 4 Live Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {statRows.map((row) => (
              <div key={row.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5c5b57]">{row.label}</span>
                  <span className="font-mono font-medium text-[#1c1c1a] tabular-nums">{row.val}%</span>
                </div>
                <div className="h-2 bg-[#f0efe9] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${row.color}`}
                    style={{ width: `${row.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 5 Daily Care Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-[#e4e3dd]">
            {PET_ACTION_LIST.map((action) => {
              const Icon = actionMeta[action].icon;
              const fx = PET_ACTION_EFFECTS[action];
              return (
                <button
                  key={action}
                  type="button"
                  onClick={() => handleAction(action)}
                  className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-[#f7f7f5] border border-[#e4e3dd] hover:border-[#1c1c1a] hover:bg-white transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[#be123c]" />
                  <span className="text-xs font-medium text-[#1c1c1a]">{actionMeta[action].label}</span>
                  <span className="font-mono text-[10px] text-[#5c5b57] tabular-nums">+{fx.carePoints}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Who Cares Best Leaderboard */}
        <aside className="lg:col-span-5 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.petCareBoardTitle}</h3>
            <p className="text-xs text-[#5c5b57] mt-0.5">{t.petCareBoardSub}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#f7f7f5] border border-[#e4e3dd] space-y-3">
            <div className="text-sm font-medium text-[#1c1c1a]" data-testid="pet-care-leader">
              {leaderHeadline}
            </div>

            <div className="h-2.5 w-full bg-[#e4e3dd] rounded-full overflow-hidden flex">
              <div
                className="h-full bg-[#1c1c1a] transition-all duration-500"
                style={{ width: `${care.shareAPercent}%` }}
              />
              <div
                className="h-full bg-[#be123c] transition-all duration-500"
                style={{ width: `${care.shareBPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#5c5b57]">
              <span>
                {nameA}: {care.shareAPercent}%
              </span>
              <span>
                {nameB}: {care.shareBPercent}%
              </span>
            </div>

            {care.bothCaredToday && (
              <p className="text-xs font-medium text-[#3f6212] pt-0.5">{t.petBothCaredToday}</p>
            )}
          </div>

          {/* Partner Breakdown */}
          <dl className="divide-y divide-[#e4e3dd] text-sm">
            {[
              {
                name: nameA,
                pts: pet.partnerACarePoints,
                actions: pet.partnerAActions,
                todayCount: care.todayA,
                dotCls: 'bg-[#1c1c1a]',
              },
              {
                name: nameB,
                pts: pet.partnerBCarePoints,
                actions: pet.partnerBActions,
                todayCount: care.todayB,
                dotCls: 'bg-[#be123c]',
              },
            ].map((row) => (
              <div key={row.name} className="py-3.5 flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.dotCls}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-medium text-[#1c1c1a] truncate">{row.name}</div>
                    <div className="text-xs text-[#5c5b57] tabular-nums">
                      {row.actions} {t.petActionsCount}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {t.petTodayCount}: {row.todayCount}
                    </div>
                  </div>
                </dt>
                <dd className="font-mono text-base font-medium text-[#1c1c1a] tabular-nums shrink-0">
                  {row.pts} <span className="font-sans text-[11px] font-normal text-[#5c5b57]">{t.petTotalPts}</span>
                </dd>
              </div>
            ))}
          </dl>

          {/* Recent Care Log */}
          <div className="pt-2 border-t border-[#e4e3dd] space-y-2.5">
            <h4 className="text-xs font-medium text-[#5c5b57]">{t.petRecentLog}</h4>
            {pet.recentLog.length === 0 ? (
              <p className="text-xs text-[#5c5b57]">{t.petLogEmpty}</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {pet.recentLog.slice(0, 6).map((entry, idx) => {
                  const actor = entry.partnerRole === 'a' ? nameA : nameB;
                  return (
                    <li key={`${entry.atMs}-${idx}`} className="flex items-baseline justify-between gap-2">
                      <span className="text-[#1c1c1a] truncate">
                        <span className="font-medium">{actor}</span> {t.petActedSuffix[entry.action]} {pet.name}
                      </span>
                      <span className="font-mono text-[11px] text-[#5c5b57] tabular-nums shrink-0">
                        {formatRelativeTime(entry.atMs, nowMs, t)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
