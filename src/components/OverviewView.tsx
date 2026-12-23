import { useEffect, useState } from 'react';
import { ArrowRight, Cake, Camera, Check, Copy, Heart } from 'lucide-react';
import type { AppTab, CoupleWorkspaceData, PartnerPreferences, PlannerSubTab } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { MOOD_OPTIONS } from '../data/seed';
import { computeCountdown, computeDaysTogether, computeStreak, formatShortDate, todayIso } from '../utils/rules';
import { computeDecayedPetStats, computePetCareComparison } from '../utils/pet';
import { PetAvatar } from './PetView';

interface OverviewViewProps {
  data: CoupleWorkspaceData;
  myRole: 'a' | 'b';
  isDemo: boolean;
  t: TranslationDict;
  onNavigate: (tab: AppTab, subTab?: PlannerSubTab) => void;
  onUpdateRoom: (patch: Partial<CoupleWorkspaceData['room']>) => void;
  onUpdatePreference: (role: 'a' | 'b', patch: Partial<PartnerPreferences>) => void;
  onOpenRoomSettings: () => void;
}

export function OverviewView({
  data,
  myRole,
  isDemo,
  t,
  onNavigate,
  onUpdateRoom,
  onUpdatePreference,
  onOpenRoomSettings,
}: OverviewViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [noteDraft, setNoteDraft] = useState(data.room.loveNoteText);
  const [noteSaved, setNoteSaved] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [activePrefRole, setActivePrefRole] = useState<'a' | 'b'>(myRole);
  const [editingPrefs, setEditingPrefs] = useState(false);
  const [nudgeSent, setNudgeSent] = useState(false);

  const nameA = data.room.partnerAName || '—';
  const nameB = data.room.partnerBName || t.waitingForPartner;
  const myName = myRole === 'a' ? data.room.partnerAName : data.room.partnerBName;
  const activePref = activePrefRole === 'a' ? data.preferences[0] : data.preferences[1];
  const [prefDraft, setPrefDraft] = useState<PartnerPreferences>(activePref);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setNoteDraft(data.room.loveNoteText);
  }, [data.room.loveNoteText]);

  useEffect(() => {
    setPrefDraft(activePref);
  }, [activePref, activePrefRole]);

  const sharedStartMilestone = data.milestones.find(
    (m) => m.id === 'ms-shared-start' || m.category === 'anniversary'
  );
  const rawStartDate = data.room.anniversaryDate;
  const effectiveStartDate =
    sharedStartMilestone &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(rawStartDate) ||
      (rawStartDate === data.room.partnerABirthday && sharedStartMilestone.date !== data.room.partnerABirthday))
      ? sharedStartMilestone.date
      : rawStartDate;

  const hasStartDate = /^\d{4}-\d{2}-\d{2}$/.test(effectiveStartDate);
  const daysTogether = hasStartDate ? computeDaysTogether(effectiveStartDate, now) : 0;
  const annivCountdown = hasStartDate ? computeCountdown(effectiveStartDate, true, now) : null;
  const completedGoals = data.goals.filter((g) => g.completed).length;
  const maxStreak = data.activities.reduce((best, act) => {
    return Math.max(best, computeStreak(act.partnerADates, now), computeStreak(act.partnerBDates, now));
  }, 0);

  const bdayAValid = /^\d{4}-\d{2}-\d{2}$/.test(data.room.partnerABirthday);
  const bdayBValid = /^\d{4}-\d{2}-\d{2}$/.test(data.room.partnerBBirthday);
  const bdayACountdown = bdayAValid ? computeCountdown(data.room.partnerABirthday, true, now) : null;
  const bdayBCountdown = bdayBValid ? computeCountdown(data.room.partnerBBirthday, true, now) : null;

  const nextDate = data.dates.find((d) => d.status === 'planned') || data.dates.find((d) => d.status === 'idea');
  const nextMilestone = [...data.milestones]
    .map((m) => ({ m, cd: computeCountdown(m.date, m.recurring, now) }))
    .filter((item) => !item.cd.isPast)
    .sort((a, b) => a.cd.days - b.cd.days)[0]?.m;
  const latestMemory = data.memories.find((m) => !m.isPhotobox) || data.memories[0];

  const countdownTitle =
    data.room.relationshipType === 'wedding'
      ? t.nextWedding
      : data.room.relationshipType === 'dating'
      ? t.nextDating
      : t.nextAnniversary;

  const moodLabel = (mood: string) =>
    t.moods[mood as keyof TranslationDict['moods']] || mood || t.notSetYet;

  const petStats = data.pet ? computeDecayedPetStats(data.pet, now.getTime()) : null;
  const petCare = data.pet ? computePetCareComparison(data.pet, todayIso()) : null;
  const petMoodLabel = (m: NonNullable<typeof petStats>['mood']) => {
    switch (m) {
      case 'ecstatic': return t.petMoodEcstatic;
      case 'happy': return t.petMoodHappy;
      case 'okay': return t.petMoodOkay;
      case 'hungry': return t.petMoodHungry;
      case 'sleepy': return t.petMoodSleepy;
      case 'sad': return t.petMoodSad;
    }
  };
  const petLeaderShort = !petCare
    ? ''
    : petCare.leader === 'none'
    ? t.petLeaderNone
    : petCare.leader === 'tie'
    ? t.petLeaderTie
    : `${petCare.leader === 'a' ? nameA : nameB} ${t.petLeadsSuffix}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(data.room.inviteCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = noteDraft.trim().slice(0, 240);
    if (!cleaned) return;
    onUpdateRoom({ loveNoteText: cleaned, loveNoteAuthor: myName || nameA });
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1800);
  };

  const handleSendNudge = () => {
    setNudgeSent(true);
    onUpdateRoom({
      loveNoteText: `${myName || nameA} ${t.nudgeMessage}`,
      loveNoteAuthor: myName || nameA,
    });
    window.setTimeout(() => setNudgeSent(false), 2200);
  };

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreference(activePrefRole, {
      coffeeOrder: prefDraft.coffeeOrder.trim().slice(0, 120),
      comfortMeal: prefDraft.comfortMeal.trim().slice(0, 120),
      flowersOrScent: prefDraft.flowersOrScent.trim().slice(0, 120),
      allergies: prefDraft.allergies.trim().slice(0, 120),
      sizes: prefDraft.sizes.trim().slice(0, 120),
      wishlist: prefDraft.wishlist.trim().slice(0, 240),
    });
    setEditingPrefs(false);
  };

  return (
    <div className="space-y-8 animate-settle">
      {/* Minimalist Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-[#5c5b57] flex flex-wrap items-center gap-2">
            <span>{hasStartDate ? `${t.togetherSince} ${formatShortDate(effectiveStartDate)}` : t.notSetYet}</span>
            <button
              type="button"
              onClick={onOpenRoomSettings}
              className="text-[#be123c] hover:underline underline-offset-4 cursor-pointer"
            >
              {t.editDates}
            </button>
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {nameA} &amp; {nameB}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.playGames}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('photobox')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            {t.openPhotobox}
          </button>
        </div>
      </div>

      {/* Compact 4-Column Metric Strip */}
      <section
        aria-label={t.daysTogether}
        className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#e4e3dd] rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#e4e3dd]"
      >
        <div className="p-5 md:p-6">
          <div className="text-xs text-[#5c5b57]">{t.daysTogether}</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#1c1c1a] tabular-nums">
            {hasStartDate ? daysTogether.toLocaleString() : '—'}
          </div>
        </div>

        <div className="p-5 md:p-6 border-l border-[#e4e3dd] lg:border-l-0">
          <div className="text-xs text-[#5c5b57]">{countdownTitle}</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#be123c] tabular-nums">
            {!annivCountdown
              ? '—'
              : annivCountdown.isToday
              ? t.todayWord
              : `${annivCountdown.days}d ${String(annivCountdown.hours).padStart(2, '0')}h`}
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="text-xs text-[#5c5b57]">{t.sharedGoals}</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#1c1c1a] tabular-nums">
            {completedGoals} / {data.goals.length}
          </div>
        </div>

        <div className="p-5 md:p-6 border-l border-[#e4e3dd] lg:border-l-0">
          <div className="text-xs text-[#5c5b57]">{t.bestStreak}</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#3f6212] tabular-nums">
            {maxStreak}d
          </div>
        </div>
      </section>

      {/* Core 2-Column Dashboard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.dailyCheckIn}</h2>
              <p className="text-xs text-[#5c5b57] mt-0.5">{t.quickMoodSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={handleSendNudge}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#be123c] bg-[#fff1f2] rounded-lg hover:bg-[#ffe4e6] cursor-pointer whitespace-nowrap"
            >
              {nudgeSent ? <Check className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
              {nudgeSent ? t.nudgeSent : t.thinkingOfYou}
            </button>
          </div>

          <div className="space-y-4 pt-3 border-t border-[#e4e3dd]">
            {[
              { role: 'a' as const, name: nameA, mood: data.room.partnerAMood, key: 'partnerAMood' as const, activeCls: 'bg-[#1c1c1a] text-white' },
              { role: 'b' as const, name: nameB, mood: data.room.partnerBMood, key: 'partnerBMood' as const, activeCls: 'bg-[#be123c] text-white' },
            ].map((row) => (
              <div key={row.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1c1c1a]">{row.name}</span>
                  <span className="text-[#5c5b57]">{t.currentMood}: {moodLabel(row.mood)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MOOD_OPTIONS.map((mood) => {
                    const canPick = isDemo || myRole === row.role;
                    return (
                      <button
                        key={`${row.key}-${mood}`}
                        type="button"
                        disabled={!canPick}
                        onClick={() => onUpdateRoom({ [row.key]: mood })}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          row.mood === mood ? row.activeCls : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                        } ${!canPick ? 'opacity-60 cursor-default' : 'cursor-pointer'}`}
                      >
                        {moodLabel(mood)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSaveNote} className="space-y-2.5 pt-3 border-t border-[#e4e3dd]">
            <div className="flex items-center justify-between">
              <label htmlFor="pinned-love-note" className="text-xs font-medium text-[#1c1c1a]">
                {t.pinnedLoveNote}
              </label>
              <span className="text-xs text-[#5c5b57]">
                {t.signedBy} {myName || nameA}
              </span>
            </div>
            <textarea
              id="pinned-love-note"
              rows={2}
              maxLength={240}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={t.loveNotePlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a] resize-none"
            />
            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer"
              >
                {t.pinNote}
              </button>
              <span className="text-xs text-[#5c5b57]">
                {noteSaved ? t.notePinned : data.room.loveNoteAuthor ? `${t.signedBy} ${data.room.loveNoteAuthor}` : ''}
              </span>
            </div>
          </form>
        </div>

        {/* Right: Room Code + At-a-Glance + Favorites */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#5c5b57]">{t.yourRoomCode}</div>
              <button
                type="button"
                onClick={onOpenRoomSettings}
                className="font-mono text-lg font-medium text-[#1c1c1a] tracking-wide hover:text-[#be123c] cursor-pointer tabular-nums"
              >
                {data.room.inviteCode || '—'}
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1c1c1a] border border-[#e4e3dd] rounded-lg hover:bg-[#f7f7f5] cursor-pointer whitespace-nowrap"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-[#3f6212]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? t.copied : t.copyCode}
            </button>
          </div>

          <div className="bg-white border border-[#e4e3dd] rounded-2xl divide-y divide-[#e4e3dd]">
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-[#5c5b57]">{t.nextDate}</div>
                <div className="font-display text-lg font-medium text-[#1c1c1a] truncate">
                  {nextDate ? nextDate.title : t.emptyAddFirstDate}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planner', 'dates')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] shrink-0 cursor-pointer whitespace-nowrap"
              >
                {t.openDatePlanner} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-[#5c5b57]">{t.upcomingMilestone}</div>
                <div className="font-display text-lg font-medium text-[#1c1c1a] truncate">
                  {nextMilestone ? nextMilestone.title : t.emptyAddFirstMilestone}
                </div>
                {nextMilestone && (
                  <div className="font-mono text-xs text-[#be123c] tabular-nums">
                    {computeCountdown(nextMilestone.date, nextMilestone.recurring, now).days}d
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planner', 'milestones')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] shrink-0 cursor-pointer whitespace-nowrap"
              >
                {t.manageCountdowns} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {latestMemory && (
                  <img
                    src={latestMemory.imageUrl}
                    alt={latestMemory.title}
                    className="w-12 h-10 rounded-lg object-cover border border-[#e4e3dd] shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs text-[#5c5b57]">
                    {t.memoryWall} · {data.memories.length} {t.keepsakes}
                  </div>
                  <div className="font-display text-base font-medium text-[#1c1c1a] truncate">
                    {latestMemory ? latestMemory.title : t.emptyAddFirstMemory}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('memories')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] shrink-0 cursor-pointer whitespace-nowrap"
              >
                {t.browseMemories} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {data.pet && petStats && (
                  <div className="shrink-0">
                    <PetAvatar species={data.pet.species} mood={petStats.mood} stage={petStats.stage} size="sm" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs text-[#5c5b57]">
                    {t.petDashTitle}
                    {petStats && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="font-mono tabular-nums">{petStats.overallHealth}%</span>
                      </>
                    )}
                  </div>
                  <div className="font-display text-base font-medium text-[#1c1c1a] truncate">
                    {data.pet && petStats
                      ? `${data.pet.name} · ${petMoodLabel(petStats.mood)}`
                      : t.petAdoptTitle}
                  </div>
                  {petLeaderShort && (
                    <div className="text-[11px] text-[#5c5b57] truncate">{petLeaderShort}</div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('pet')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1c1a] hover:text-[#be123c] shrink-0 cursor-pointer whitespace-nowrap"
              >
                {data.pet ? t.petOpenBtn : t.petAdoptBtn} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Both Partners Birthday Tracker */}
          <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-[#1c1c1a] inline-flex items-center gap-2">
                <Cake className="w-4 h-4 text-[#be123c]" aria-hidden="true" />
                {t.birthdaysTitle}
              </h3>
              <button
                type="button"
                onClick={onOpenRoomSettings}
                className="text-xs font-medium text-[#5c5b57] hover:text-[#be123c] underline underline-offset-4 cursor-pointer"
              >
                {t.editDates}
              </button>
            </div>
            <div className="divide-y divide-[#e4e3dd] text-sm">
              {[
                { label: nameA, date: data.room.partnerABirthday, cd: bdayACountdown, valid: bdayAValid },
                { label: nameB, date: data.room.partnerBBirthday, cd: bdayBCountdown, valid: bdayBValid },
              ].map((b, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-[#1c1c1a] truncate">{b.label}</div>
                    <div className="text-xs text-[#5c5b57] tabular-nums">
                      {b.valid ? formatShortDate(b.date) : t.birthdayMissingHint}
                    </div>
                  </div>
                  <div className="font-mono text-sm font-medium text-[#be123c] tabular-nums shrink-0">
                    {!b.cd ? '—' : b.cd.isToday ? t.todayWord : `${b.cd.days}d`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collapsible Know Me Favorites */}
          <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-[#1c1c1a]">{t.knowMe}</h3>
              <button
                type="button"
                onClick={() => setShowPrefs((v) => !v)}
                className="text-xs font-medium text-[#5c5b57] hover:text-[#be123c] underline underline-offset-4 cursor-pointer"
              >
                {showPrefs ? t.hideFavorites : t.showFavorites}
              </button>
            </div>

            {showPrefs && (
              <div className="pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 p-1 bg-[#f7f7f5] rounded-lg">
                    <button
                      type="button"
                      onClick={() => { setActivePrefRole('a'); setEditingPrefs(false); }}
                      className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        activePrefRole === 'a' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                      }`}
                    >
                      {nameA}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setActivePrefRole('b'); setEditingPrefs(false); }}
                      className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        activePrefRole === 'b' ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57]'
                      }`}
                    >
                      {nameB}
                    </button>
                  </div>
                  {!editingPrefs && (isDemo || activePrefRole === myRole) && (
                    <button
                      type="button"
                      onClick={() => setEditingPrefs(true)}
                      className="text-xs text-[#5c5b57] hover:text-[#1c1c1a] underline underline-offset-4 cursor-pointer"
                    >
                      {t.editFavorites}
                    </button>
                  )}
                </div>
                {!isDemo && activePrefRole !== myRole && (
                  <p className="text-[11px] text-[#5c5b57]">{t.prefOnlySelfHint}</p>
                )}

                {editingPrefs ? (
                  <form onSubmit={handleSavePrefs} className="space-y-2.5">
                    {(
                      [
                        ['coffeeOrder', t.prefCoffee],
                        ['comfortMeal', t.prefMeal],
                        ['flowersOrScent', t.prefScent],
                        ['allergies', t.prefAllergies],
                        ['sizes', t.prefSizes],
                        ['wishlist', t.prefWishlist],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="block space-y-1">
                        <span className="text-[11px] text-[#5c5b57]">{label}</span>
                        <input
                          type="text"
                          value={prefDraft[key]}
                          onChange={(e) => setPrefDraft({ ...prefDraft, [key]: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                        />
                      </label>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <button type="submit" className="px-3 py-1.5 text-xs font-medium text-white bg-[#be123c] rounded-lg cursor-pointer">
                        {t.saveFavorites}
                      </button>
                      <button type="button" onClick={() => setEditingPrefs(false)} className="px-3 py-1.5 text-xs text-[#5c5b57] cursor-pointer">
                        {t.cancel}
                      </button>
                    </div>
                  </form>
                ) : (
                  <dl className="divide-y divide-[#e4e3dd] text-xs">
                    {[
                      [t.prefCoffee, activePref.coffeeOrder],
                      [t.prefMeal, activePref.comfortMeal],
                      [t.prefScent, activePref.flowersOrScent],
                      [t.prefAllergies, activePref.allergies],
                      [t.prefSizes, activePref.sizes],
                      [t.prefWishlist, activePref.wishlist],
                    ].map(([k, v]) => (
                      <div key={k} className="py-2 flex items-baseline justify-between gap-3">
                        <dt className="text-[#5c5b57]">{k}</dt>
                        <dd className="text-right text-[#1c1c1a]">{v || t.emptyNone}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
