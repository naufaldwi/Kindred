import { useEffect, useState } from 'react';
import { Check, Plus, Shuffle, Trash2 } from 'lucide-react';
import type {
  ActivityCadence,
  CoupleWorkspaceData,
  DateBudget,
  DatePlan,
  DateStatus,
  DateVibe,
  GoalCategory,
  GoalOwner,
  Milestone,
  MilestoneCategory,
  PlannerSubTab,
  SharedActivity,
  SharedGoal,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  clampGoalProgress,
  computeCountdown,
  computeStreak,
  formatShortDate,
  getRecentDays,
  pickRandomDateIdea,
  todayIso,
  toggleDateInList,
} from '../utils/rules';
import { playChime } from '../utils/sound';

interface PlannerViewProps {
  data: CoupleWorkspaceData;
  subTab: PlannerSubTab;
  t: TranslationDict;
  onChangeSubTab: (tab: PlannerSubTab) => void;
  onAddDate: (item: Omit<DatePlan, 'id'>) => void;
  onUpdateDate: (id: string, patch: Partial<DatePlan>) => void;
  onDeleteDate: (id: string) => void;
  onAddGoal: (item: Omit<SharedGoal, 'id'>) => void;
  onUpdateGoal: (id: string, patch: Partial<SharedGoal>) => void;
  onDeleteGoal: (id: string) => void;
  onAddActivity: (item: Omit<SharedActivity, 'id'>) => void;
  onUpdateActivity: (id: string, patch: Partial<SharedActivity>) => void;
  onDeleteActivity: (id: string) => void;
  onAddMilestone: (item: Omit<Milestone, 'id'>) => void;
  onDeleteMilestone: (id: string) => void;
}

export function PlannerView({
  data,
  subTab,
  t,
  onChangeSubTab,
  onAddDate,
  onUpdateDate,
  onDeleteDate,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
  onAddMilestone,
  onDeleteMilestone,
}: PlannerViewProps) {
  const [now, setNow] = useState(() => new Date());
  const today = todayIso(now);
  const recentDays = getRecentDays(7, now);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const subTabs: ReadonlyArray<{ id: PlannerSubTab; label: string }> = [
    { id: 'dates', label: t.tabDates },
    { id: 'goals', label: t.tabGoals },
    { id: 'activities', label: t.tabActivities },
    { id: 'milestones', label: t.tabMilestones },
  ];

  const vibeLabel = (v: DateVibe): string => {
    switch (v) {
      case 'cozy': return t.vibeCozy;
      case 'outdoors': return t.vibeOutdoors;
      case 'foodie': return t.vibeFoodie;
      case 'creative': return t.vibeCreative;
      case 'adventure': return t.vibeAdventure;
    }
  };

  const budgetLabel = (b: DateBudget): string => (b === 'Free' ? t.budgetFree : b);

  const statusLabel = (s: DateStatus): string => {
    switch (s) {
      case 'idea': return t.statusIdea;
      case 'planned': return t.statusPlanned;
      case 'completed': return t.statusCompleted;
    }
  };

  const goalCatLabel = (cat: GoalCategory | 'all'): string => {
    switch (cat) {
      case 'all': return t.allFilter;
      case 'travel': return t.catTravel;
      case 'home': return t.catHome;
      case 'finance': return t.catFinance;
      case 'wellness': return t.catWellness;
      case 'fun': return t.catFun;
    }
  };

  const ownerLabelText = (owner: GoalOwner): string => {
    if (owner === 'Partner A') return data.room.partnerAName || t.partnerAName;
    if (owner === 'Partner B') return data.room.partnerBName || t.waitingForPartner;
    return t.ownerBoth;
  };

  const cadenceLabel = (c: ActivityCadence): string =>
    c === 'daily' ? t.cadenceDaily : t.cadenceWeekly;

  const milestoneCatLabel = (cat: MilestoneCategory): string => {
    switch (cat) {
      case 'anniversary': return t.catAnniversary;
      case 'trip': return t.catTrip;
      case 'birthday': return t.catBirthday;
      case 'milestone': return t.catMilestone;
    }
  };

  // --- Dates state ---
  const [vibeFilter, setVibeFilter] = useState<DateVibe | 'all'>('all');
  const [budgetFilter, setBudgetFilter] = useState<DateBudget | 'all'>('all');
  const [pickedDate, setPickedDate] = useState<DatePlan | null>(null);
  const [dateTitle, setDateTitle] = useState('');
  const [dateVibe, setDateVibe] = useState<DateVibe>('cozy');
  const [dateBudget, setDateBudget] = useState<DateBudget>('$');
  const [dateLocation, setDateLocation] = useState('');
  const [dateWhen, setDateWhen] = useState('');
  const [dateError, setDateError] = useState<string | null>(null);

  const filteredDates = data.dates.filter((d) => {
    if (vibeFilter !== 'all' && d.vibe !== vibeFilter) return false;
    if (budgetFilter !== 'all' && d.budget !== budgetFilter) return false;
    return true;
  });

  const handleCreateDate = (e: React.FormEvent) => {
    e.preventDefault();
    const title = dateTitle.trim();
    if (!title) {
      setDateError(t.errDateTitle);
      return;
    }
    setDateError(null);
    onAddDate({
      title: title.slice(0, 100),
      vibe: dateVibe,
      budget: dateBudget,
      status: dateWhen ? 'planned' : 'idea',
      plannedDate: dateWhen,
      location: dateLocation.trim().slice(0, 100),
      notes: '',
    });
    setDateTitle('');
    setDateLocation('');
    setDateWhen('');
    playChime(true);
  };

  const cycleDateStatus = (status: DateStatus): DateStatus => {
    if (status === 'idea') return 'planned';
    if (status === 'planned') return 'completed';
    return 'idea';
  };

  const handleSpinDate = () => {
    const choice = pickRandomDateIdea(data.dates, vibeFilter, budgetFilter);
    setPickedDate(choice);
    if (choice) playChime(true);
  };

  // --- Goals state ---
  const [goalFilter, setGoalFilter] = useState<GoalCategory | 'all'>('all');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCat, setGoalCat] = useState<GoalCategory>('travel');
  const [goalOwner, setGoalOwner] = useState<GoalOwner>('Both');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalError, setGoalError] = useState<string | null>(null);

  const filteredGoals = goalFilter === 'all' ? data.goals : data.goals.filter((g) => g.category === goalFilter);
  const overallGoalProgress =
    data.goals.length === 0
      ? 0
      : Math.round(data.goals.reduce((sum, g) => sum + g.progress, 0) / data.goals.length);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const title = goalTitle.trim();
    if (!title) {
      setGoalError(t.errGoalTitle);
      return;
    }
    setGoalError(null);
    onAddGoal({
      title: title.slice(0, 100),
      category: goalCat,
      progress: 0,
      ownerLabel: goalOwner,
      targetDate: goalTarget,
      completed: false,
      notes: '',
    });
    setGoalTitle('');
    setGoalTarget('');
    playChime(true);
  };

  // --- Activities state ---
  const [actTitle, setActTitle] = useState('');
  const [actCadence, setActCadence] = useState<ActivityCadence>('daily');
  const [actError, setActError] = useState<string | null>(null);

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    const title = actTitle.trim();
    if (!title) {
      setActError(t.errActTitle);
      return;
    }
    setActError(null);
    onAddActivity({
      title: title.slice(0, 80),
      cadence: actCadence,
      category: 'connection',
      partnerADates: [],
      partnerBDates: [],
    });
    setActTitle('');
    playChime(true);
  };

  // --- Milestones state ---
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [msCat, setMsCat] = useState<MilestoneCategory>('milestone');
  const [msRecurring, setMsRecurring] = useState(true);
  const [msNote, setMsNote] = useState('');
  const [msError, setMsError] = useState<string | null>(null);

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const title = msTitle.trim();
    if (!title) {
      setMsError(t.errMsTitle);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(msDate)) {
      setMsError(t.errMsDate);
      return;
    }
    setMsError(null);
    onAddMilestone({
      title: title.slice(0, 80),
      date: msDate,
      category: msCat,
      recurring: msRecurring,
      note: msNote.trim().slice(0, 160),
    });
    setMsTitle('');
    setMsDate('');
    setMsNote('');
    playChime(true);
  };

  const partnerANameDisplay = data.room.partnerAName || '—';
  const partnerBNameDisplay = data.room.partnerBName || t.waitingForPartner;

  return (
    <div className="space-y-8 animate-settle">
      <div className="space-y-2">
        <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
          {t.plannerTitle}
        </h1>
        <p className="text-sm text-[#5c5b57]">
          {t.plannerSubtitle}
        </p>
      </div>

      <div role="tablist" aria-label={t.plannerTitle} className="flex flex-wrap gap-1.5 p-1 bg-[#eae9e3] rounded-xl w-fit">
        {subTabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeSubTab(tab.id)}
              className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'bg-white text-[#1c1c1a] shadow-xs' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* DATES SUB-TAB */}
      {subTab === 'dates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#e4e3dd] rounded-2xl p-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={t.fieldVibe}
                  value={vibeFilter}
                  onChange={(e) => setVibeFilter(e.target.value as DateVibe | 'all')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="all">{t.filterAllVibes}</option>
                  <option value="cozy">{t.vibeCozy}</option>
                  <option value="outdoors">{t.vibeOutdoors}</option>
                  <option value="foodie">{t.vibeFoodie}</option>
                  <option value="creative">{t.vibeCreative}</option>
                  <option value="adventure">{t.vibeAdventure}</option>
                </select>
                <select
                  aria-label={t.fieldBudget}
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value as DateBudget | 'all')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="all">{t.filterAnyBudget}</option>
                  <option value="Free">{t.budgetFree}</option>
                  <option value="$">$</option>
                  <option value="$$">$$</option>
                  <option value="$$$">$$$</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleSpinDate}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" />
                {t.pickDateForUs}
              </button>
            </div>

            {pickedDate && (
              <div className="bg-[#fff1f2] border border-[#fecdd3] rounded-2xl p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-[#9f1239]">{t.tonightsPick}</div>
                  <div className="font-display text-xl font-semibold text-[#1c1c1a]">{pickedDate.title}</div>
                  <div className="text-xs text-[#5c5b57] mt-0.5">
                    {vibeLabel(pickedDate.vibe)} · {budgetLabel(pickedDate.budget)}
                    {pickedDate.location ? ` · ${pickedDate.location}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDate(pickedDate.id, { status: 'planned', plannedDate: today });
                    setPickedDate(null);
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer whitespace-nowrap"
                >
                  {t.scheduleToday}
                </button>
              </div>
            )}

            <div className="bg-white border border-[#e4e3dd] rounded-2xl divide-y divide-[#e4e3dd]">
              {filteredDates.length === 0 ? (
                <p className="p-8 text-sm text-[#5c5b57] text-center">
                  {t.noDatesYet}
                </p>
              ) : (
                filteredDates.map((d) => (
                  <div key={d.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5c5b57]">
                        <span>{vibeLabel(d.vibe)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{budgetLabel(d.budget)}</span>
                        {d.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{d.location}</span>
                          </>
                        )}
                        {d.plannedDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatShortDate(d.plannedDate)}</span>
                          </>
                        )}
                      </div>
                      <h3
                        className={`font-display text-lg font-medium ${
                          d.status === 'completed' ? 'text-[#5c5b57] line-through' : 'text-[#1c1c1a]'
                        }`}
                      >
                        {d.title}
                      </h3>
                      {d.notes && <p className="text-xs text-[#5c5b57]">{d.notes}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateDate(d.id, { status: cycleDateStatus(d.status) })}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                          d.status === 'completed'
                            ? 'bg-[#f0f5e8] text-[#3f6212]'
                            : d.status === 'planned'
                            ? 'bg-[#fff1f2] text-[#be123c]'
                            : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                        }`}
                      >
                        {statusLabel(d.status)}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDate(d.id)}
                        aria-label={`Delete ${d.title}`}
                        className="p-2 text-[#5c5b57] hover:text-[#be123c] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleCreateDate} className="lg:col-span-4 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.addDateHeading}</h2>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldTitle}</span>
              <input
                type="text"
                value={dateTitle}
                onChange={(e) => setDateTitle(e.target.value)}
                placeholder={t.dateTitlePh}
                maxLength={100}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldVibe}</span>
                <select
                  value={dateVibe}
                  onChange={(e) => setDateVibe(e.target.value as DateVibe)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="cozy">{t.vibeCozy}</option>
                  <option value="outdoors">{t.vibeOutdoors}</option>
                  <option value="foodie">{t.vibeFoodie}</option>
                  <option value="creative">{t.vibeCreative}</option>
                  <option value="adventure">{t.vibeAdventure}</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldBudget}</span>
                <select
                  value={dateBudget}
                  onChange={(e) => setDateBudget(e.target.value as DateBudget)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="Free">{t.budgetFree}</option>
                  <option value="$">$</option>
                  <option value="$$">$$</option>
                  <option value="$$$">$$$</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldLocationOpt}</span>
              <input
                type="text"
                value={dateLocation}
                onChange={(e) => setDateLocation(e.target.value)}
                placeholder={t.dateLocPh}
                maxLength={100}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldPlannedDateOpt}</span>
              <input
                type="date"
                value={dateWhen}
                onChange={(e) => setDateWhen(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg tabular-nums"
              />
            </label>
            {dateError && <p className="text-xs text-[#be123c]">{dateError}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.saveDateBtn}
            </button>
          </form>
        </div>
      )}

      {/* GOALS SUB-TAB */}
      {subTab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-[#e4e3dd] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'travel', 'home', 'finance', 'wellness', 'fun'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGoalFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      goalFilter === cat ? 'bg-[#1c1c1a] text-white' : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                    }`}
                  >
                    {goalCatLabel(cat)}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-[#5c5b57] tabular-nums">
                {t.overallLabel}: {overallGoalProgress}%
              </span>
            </div>

            <div className="bg-white border border-[#e4e3dd] rounded-2xl divide-y divide-[#e4e3dd]">
              {filteredGoals.length === 0 ? (
                <p className="p-8 text-sm text-[#5c5b57] text-center">{t.noGoalsYet}</p>
              ) : (
                filteredGoals.map((goal) => (
                  <div key={goal.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#5c5b57]">
                          {goalCatLabel(goal.category)}
                          <span aria-hidden="true" className="mx-2">·</span>
                          {ownerLabelText(goal.ownerLabel)}
                          {goal.targetDate && (
                            <>
                              <span aria-hidden="true" className="mx-2">·</span>
                              <span className="tabular-nums">{t.targetLabel} {formatShortDate(goal.targetDate)}</span>
                            </>
                          )}
                        </div>
                        <h3 className={`mt-0.5 font-display text-lg font-medium ${goal.completed ? 'text-[#3f6212]' : 'text-[#1c1c1a]'}`}>
                          {goal.title}
                        </h3>
                        {goal.notes && <p className="text-xs text-[#5c5b57] mt-0.5">{goal.notes}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-sm font-medium text-[#1c1c1a] tabular-nums">
                          {goal.progress}%
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteGoal(goal.id)}
                          aria-label={`Delete ${goal.title}`}
                          className="p-1.5 text-[#5c5b57] hover:text-[#be123c] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      aria-label={goal.title}
                      value={goal.progress}
                      onChange={(e) => {
                        const next = clampGoalProgress(Number(e.target.value));
                        onUpdateGoal(goal.id, next);
                      }}
                      className="w-full accent-[#be123c] cursor-pointer"
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleCreateGoal} className="lg:col-span-4 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.addGoalHeading}</h2>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldTitle}</span>
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder={t.goalTitlePh}
                maxLength={100}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldCategory}</span>
                <select
                  value={goalCat}
                  onChange={(e) => setGoalCat(e.target.value as GoalCategory)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="travel">{t.catTravel}</option>
                  <option value="home">{t.catHome}</option>
                  <option value="finance">{t.catFinance}</option>
                  <option value="wellness">{t.catWellness}</option>
                  <option value="fun">{t.catFun}</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldOwner}</span>
                <select
                  value={goalOwner}
                  onChange={(e) => setGoalOwner(e.target.value as GoalOwner)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="Both">{t.ownerBoth}</option>
                  <option value="Partner A">{partnerANameDisplay}</option>
                  <option value="Partner B">{partnerBNameDisplay}</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldTargetDateOpt}</span>
              <input
                type="date"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg tabular-nums"
              />
            </label>
            {goalError && <p className="text-xs text-[#be123c]">{goalError}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.addGoalBtn}
            </button>
          </form>
        </div>
      )}

      {/* ACTIVITIES SUB-TAB */}
      {subTab === 'activities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#e4e3dd] rounded-2xl divide-y divide-[#e4e3dd]">
            {data.activities.length === 0 ? (
              <p className="p-8 text-sm text-[#5c5b57] text-center">{t.noActivitiesYet}</p>
            ) : (
              data.activities.map((act) => {
                const aDoneToday = act.partnerADates.includes(today);
                const bDoneToday = act.partnerBDates.includes(today);
                const aStreak = computeStreak(act.partnerADates, now);
                const bStreak = computeStreak(act.partnerBDates, now);
                return (
                  <div key={act.id} className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#5c5b57]">
                          {cadenceLabel(act.cadence)}
                        </div>
                        <h3 className="font-display text-lg font-medium text-[#1c1c1a]">{act.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteActivity(act.id)}
                        aria-label={`Delete ${act.title}`}
                        className="p-1.5 text-[#5c5b57] hover:text-[#be123c] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {[
                        { role: 'a' as const, name: partnerANameDisplay, dates: act.partnerADates, done: aDoneToday, streak: aStreak, activeCls: 'bg-[#1c1c1a] text-white' },
                        { role: 'b' as const, name: partnerBNameDisplay, dates: act.partnerBDates, done: bDoneToday, streak: bStreak, activeCls: 'bg-[#be123c] text-white' },
                      ].map((row) => (
                        <div key={row.role} className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-[140px]">
                            <button
                              type="button"
                              onClick={() => {
                                const nextDates = toggleDateInList(row.dates, today);
                                onUpdateActivity(
                                  act.id,
                                  row.role === 'a' ? { partnerADates: nextDates } : { partnerBDates: nextDates }
                                );
                                playChime(true);
                              }}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                row.done ? row.activeCls : 'bg-[#f7f7f5] text-[#5c5b57] hover:text-[#1c1c1a]'
                              }`}
                            >
                              {row.done && <Check className="w-3 h-3" />}
                              {row.name}
                            </button>
                            <span className="font-mono text-[#5c5b57] tabular-nums">{row.streak}d</span>
                          </div>

                          <div className="flex items-center gap-1.5" aria-label={row.name}>
                            {recentDays.map((day) => {
                              const checked = row.dates.includes(day);
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  title={day}
                                  aria-label={`${row.name} ${day}`}
                                  onClick={() => {
                                    const nextDates = toggleDateInList(row.dates, day);
                                    onUpdateActivity(
                                      act.id,
                                      row.role === 'a' ? { partnerADates: nextDates } : { partnerBDates: nextDates }
                                    );
                                  }}
                                  className={`w-6 h-6 rounded-md text-[10px] font-mono transition-colors cursor-pointer ${
                                    checked
                                      ? row.role === 'a'
                                        ? 'bg-[#1c1c1a] text-white'
                                        : 'bg-[#be123c] text-white'
                                      : 'bg-[#f7f7f5] text-[#5c5b57] border border-[#e4e3dd]'
                                  }`}
                                >
                                  {day.slice(8)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleCreateActivity} className="lg:col-span-4 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.addRitualHeading}</h2>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.actNameLabel}</span>
              <input
                type="text"
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                placeholder={t.actNamePh}
                maxLength={80}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldCadence}</span>
              <select
                value={actCadence}
                onChange={(e) => setActCadence(e.target.value as ActivityCadence)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
              >
                <option value="daily">{t.cadenceDaily}</option>
                <option value="weekly">{t.cadenceWeekly}</option>
              </select>
            </label>
            {actError && <p className="text-xs text-[#be123c]">{actError}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.addActBtn}
            </button>
          </form>
        </div>
      )}

      {/* MILESTONES SUB-TAB */}
      {subTab === 'milestones' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {data.milestones.length === 0 ? (
              <div className="bg-white border border-[#e4e3dd] rounded-2xl p-8 text-sm text-[#5c5b57] text-center">
                {t.noMilestonesYet}
              </div>
            ) : (
              data.milestones.map((ms) => {
                const cd = computeCountdown(ms.date, ms.recurring, now);
                return (
                  <div
                    key={ms.id}
                    className="bg-white border border-[#e4e3dd] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-[#5c5b57]">
                        {milestoneCatLabel(ms.category)}
                        <span aria-hidden="true" className="mx-2">·</span>
                        {formatShortDate(ms.date)}
                        {ms.recurring && (
                          <>
                            <span aria-hidden="true" className="mx-2">·</span>
                            {t.repeatsYearly}
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#1c1c1a]">{ms.title}</h3>
                      {ms.note && <p className="text-sm text-[#5c5b57]">{ms.note}</p>}
                    </div>

                    <div className="flex items-center gap-5 shrink-0">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-2xl font-semibold text-[#be123c]">
                          {cd.isToday ? t.todayWord : cd.isPast ? t.passedWord : `${cd.days}d`}
                        </div>
                        {!cd.isToday && !cd.isPast && (
                          <div className="text-xs text-[#5c5b57]">
                            {String(cd.hours).padStart(2, '0')}h {String(cd.minutes).padStart(2, '0')}m{' '}
                            {String(cd.seconds).padStart(2, '0')}s
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteMilestone(ms.id)}
                        aria-label={`Delete ${ms.title}`}
                        className="p-2 text-[#5c5b57] hover:text-[#be123c] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleCreateMilestone} className="lg:col-span-4 bg-white border border-[#e4e3dd] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1c1c1a]">{t.addCountdownHeading}</h2>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldTitle}</span>
              <input
                type="text"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder={t.msTitlePh}
                maxLength={80}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg focus:outline-none focus:border-[#1c1c1a]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldDate}</span>
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldCategory}</span>
              <select
                value={msCat}
                onChange={(e) => setMsCat(e.target.value as MilestoneCategory)}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
              >
                <option value="anniversary">{t.catAnniversary}</option>
                <option value="trip">{t.catTrip}</option>
                <option value="birthday">{t.catBirthday}</option>
                <option value="milestone">{t.catMilestone}</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#1c1c1a]">
              <input
                type="checkbox"
                checked={msRecurring}
                onChange={(e) => setMsRecurring(e.target.checked)}
                className="accent-[#be123c]"
              />
              {t.repeatYearlyCheck}
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldNoteOpt}</span>
              <input
                type="text"
                value={msNote}
                onChange={(e) => setMsNote(e.target.value)}
                placeholder={t.msNotePh}
                maxLength={160}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
              />
            </label>
            {msError && <p className="text-xs text-[#be123c]">{msError}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.saveCountdownBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
