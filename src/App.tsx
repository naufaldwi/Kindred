import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { LoginView } from './components/LoginView';
import { SetupView, type SetupFavoritesDraft } from './components/SetupView';
import { OverviewView } from './components/OverviewView';
import { GamesView } from './components/GamesView';
import { PlannerView } from './components/PlannerView';
import { MemoriesView } from './components/MemoriesView';
import { PhotoboxView } from './components/PhotoboxView';
import { PetView } from './components/PetView';
import { RoomModal } from './components/RoomModal';
import { TRANSLATIONS, type LanguageCode } from './i18n/translations';
import type {
  AppTab,
  CoupleRoom,
  CoupleWorkspaceData,
  DatePlan,
  GameId,
  GameScore,
  MemoryItem,
  Milestone,
  PartnerPreferences,
  PetActionType,
  PetSpecies,
  PlannerSubTab,
  RelationshipType,
  SharedActivity,
  SharedGoal,
} from './types';
import { createBlankWorkspace, createEmptyGameScores, createSeedWorkspace } from './data/seed';
import { applyPetCareAction, createAdoptedPet } from './utils/pet';
import { todayIso } from './utils/rules';
import {
  auth,
  deleteCloudDoc,
  ensureUserRoom,
  joinCloudRoomByCode,
  loadCloudWorkspace,
  resetCloudRoomToBlank,
  saveCloudPet,
  signInWithGoogle,
  signOutUser,
  subscribeCloudPet,
  updateCloudRoom,
  upsertCloudDoc,
  upsertDocEnsureExists,
} from './lib/firebase';

const STORAGE_KEY = 'kindred_couple_workspace_v1';
const LANG_KEY = 'kindred_language_v1';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadLocalWorkspace(): CoupleWorkspaceData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedWorkspace();
    const parsed = JSON.parse(raw) as CoupleWorkspaceData;
    if (parsed && parsed.room && Array.isArray(parsed.memories)) {
      const emptyScores = createEmptyGameScores();
      const seed = createSeedWorkspace();
      return {
        ...seed,
        ...parsed,
        room: {
          ...seed.room,
          ...parsed.room,
        },
        gameScores: {
          ...emptyScores,
          ...seed.gameScores,
          ...(parsed.gameScores || {}),
        },
        pet: parsed.pet !== undefined ? parsed.pet : seed.pet,
      };
    }
  } catch {
    // ignore corrupt local cache
  }
  return createSeedWorkspace();
}

function loadInitialLang(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANG_KEY) as LanguageCode | null;
    if (saved && TRANSLATIONS[saved]) return saved;
  } catch {
    // ignore
  }
  return 'en';
}

function shouldAutoStartDemo(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('demo') === '1' || params.get('autostart') === '1';
}

function KindredApp() {
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [plannerSubTab, setPlannerSubTab] = useState<PlannerSubTab>('dates');
  const [lang, setLang] = useState<LanguageCode>(() => loadInitialLang());
  const [data, setData] = useState<CoupleWorkspaceData>(() =>
    shouldAutoStartDemo() ? loadLocalWorkspace() : createBlankWorkspace()
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(() => shouldAutoStartDemo());
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const pendingRoomCodeRef = useRef<string | null>(null);

  const t = TRANSLATIONS[lang];
  const myRole: 'a' | 'b' =
    !isDemo && user && data.room.partnerBId && user.uid === data.room.partnerBId ? 'b' : 'a';

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Persist local demo mode only
  useEffect(() => {
    if (!isDemo || (user && roomId)) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }, [data, isDemo, user, roomId]);

  const formatSyncError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err || '');
    if (raw.toLowerCase().includes('client is offline') || raw.toLowerCase().includes('unavailable')) {
      return 'Connection to Firestore was interrupted. Please check your internet connection (or disable interfering browser extensions) and retry.';
    }
    return raw || 'Unable to sync couple room.';
  };

  const connectUserRoom = async (nextUser: User, pendingCode?: string | null) => {
    setIsSyncing(true);
    setAuthError(null);
    try {
      let rid: string;
      if (pendingCode) {
        rid = await joinCloudRoomByCode(
          pendingCode,
          nextUser.uid,
          nextUser.email || 'partner@example.com',
          nextUser.displayName || 'Partner'
        );
      } else {
        rid = await ensureUserRoom(
          nextUser.uid,
          nextUser.email || 'partner@example.com',
          nextUser.displayName || 'Partner'
        );
      }
      const cloud = await loadCloudWorkspace(rid);
      setRoomId(rid);
      setIsDemo(false);
      setData(cloud);
    } catch (err) {
      setAuthError(formatSyncError(err));
    } finally {
      setIsSyncing(false);
    }
  };

  // Listen to Firebase Auth state and connect/join blank-slate room
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setRoomId(null);
        return;
      }
      const pendingCode = pendingRoomCodeRef.current;
      pendingRoomCodeRef.current = null;
      await connectUserRoom(nextUser, pendingCode);
    });
    return unsub;
  }, []);

  // Real-time cloud subscription for shared couple pet
  useEffect(() => {
    if (!user || !roomId || isDemo) return;
    const unsub = subscribeCloudPet(
      roomId,
      (remotePet) => {
        setData((prev) => ({ ...prev, pet: remotePet }));
      },
      () => {
        // ignore transient subscription errors
      }
    );
    return unsub;
  }, [user, roomId, isDemo]);

  const handleNavigate = (tab: AppTab, subTab?: PlannerSubTab) => {
    setActiveTab(tab);
    if (subTab) setPlannerSubTab(subTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterDemo = () => {
    setData(loadLocalWorkspace());
    setIsDemo(true);
    setActiveTab('overview');
  };

  const handleSignIn = async (pendingCode?: string) => {
    setAuthError(null);
    if (pendingCode) pendingRoomCodeRef.current = pendingCode;
    setIsSyncing(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      pendingRoomCodeRef.current = null;
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleJoinRoomCode = async (code: string) => {
    if (!user) return;
    setAuthError(null);
    setIsSyncing(true);
    try {
      const rid = await joinCloudRoomByCode(
        code,
        user.uid,
        user.email || 'partner@example.com',
        user.displayName || 'Partner'
      );
      const cloud = await loadCloudWorkspace(rid);
      setRoomId(rid);
      setData(cloud);
      setRoomModalOpen(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not join that room code.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setRoomModalOpen(false);
    setIsDemo(false);
    setRoomId(null);
    setData(createBlankWorkspace());
    setActiveTab('overview');
  };

  const handleExitDemo = () => {
    setRoomModalOpen(false);
    setIsDemo(false);
    setData(createBlankWorkspace());
    setActiveTab('overview');
  };

  const syncWrite = (fn: () => Promise<void>) => {
    if (!user || !roomId || isDemo) return;
    void fn().catch((err) => {
      setAuthError(err instanceof Error ? err.message : 'Cloud sync error.');
    });
  };

  const updateRoom = (patch: Partial<CoupleRoom>) => {
    const nextRoom: CoupleRoom = { ...data.room, ...patch };
    setData((prev) => {
      let nextMilestones = prev.milestones;
      if (patch.anniversaryDate && /^\d{4}-\d{2}-\d{2}$/.test(patch.anniversaryDate)) {
        const relTitle =
          nextRoom.relationshipType === 'wedding'
            ? t.relWedding
            : nextRoom.relationshipType === 'dating'
            ? t.relDating
            : nextRoom.relationshipType === 'custom'
            ? t.relCustom
            : t.relAnniversary;
        const msAnniv: Milestone = {
          id: 'ms-shared-start',
          title: relTitle,
          date: patch.anniversaryDate,
          category: 'anniversary',
          recurring: true,
          note: '',
        };
        nextMilestones = [
          ...nextMilestones.filter((m) => m.id !== 'ms-shared-start'),
          msAnniv,
        ];
      }
      if (patch.partnerABirthday && /^\d{4}-\d{2}-\d{2}$/.test(patch.partnerABirthday)) {
        const msA: Milestone = {
          id: 'ms-bday-a',
          title: nextRoom.partnerAName || t.partnerAName,
          date: patch.partnerABirthday,
          category: 'birthday',
          recurring: true,
          note: t.yourBirthday,
        };
        nextMilestones = [...nextMilestones.filter((m) => m.id !== 'ms-bday-a'), msA];
      }
      if (patch.partnerBBirthday && /^\d{4}-\d{2}-\d{2}$/.test(patch.partnerBBirthday)) {
        const msB: Milestone = {
          id: 'ms-bday-b',
          title: nextRoom.partnerBName || t.partnerBName,
          date: patch.partnerBBirthday,
          category: 'birthday',
          recurring: true,
          note: t.partnerBirthday,
        };
        nextMilestones = [...nextMilestones.filter((m) => m.id !== 'ms-bday-b'), msB];
      }
      return { ...prev, room: { ...prev.room, ...patch }, milestones: nextMilestones };
    });

    syncWrite(() => updateCloudRoom(roomId!, patch));

    if (user && roomId && !isDemo) {
      if (patch.anniversaryDate && /^\d{4}-\d{2}-\d{2}$/.test(patch.anniversaryDate)) {
        const relTitle =
          nextRoom.relationshipType === 'wedding'
            ? t.relWedding
            : nextRoom.relationshipType === 'dating'
            ? t.relDating
            : nextRoom.relationshipType === 'custom'
            ? t.relCustom
            : t.relAnniversary;
        const fields = {
          title: relTitle,
          date: patch.anniversaryDate,
          category: 'anniversary',
          recurring: true,
          note: '',
        };
        syncWrite(() => upsertDocEnsureExists(roomId, 'milestones', 'ms-shared-start', fields, fields, user.uid));
      }
      if (patch.partnerABirthday && /^\d{4}-\d{2}-\d{2}$/.test(patch.partnerABirthday)) {
        const fields = {
          title: nextRoom.partnerAName || t.partnerAName,
          date: patch.partnerABirthday,
          category: 'birthday',
          recurring: true,
          note: t.yourBirthday,
        };
        syncWrite(() => upsertDocEnsureExists(roomId, 'milestones', 'ms-bday-a', fields, fields, user.uid));
      }
      if (patch.partnerBBirthday && /^\d{4}-\d{2}-\d{2}$/.test(patch.partnerBBirthday)) {
        const fields = {
          title: nextRoom.partnerBName || t.partnerBName,
          date: patch.partnerBBirthday,
          category: 'birthday',
          recurring: true,
          note: t.partnerBirthday,
        };
        syncWrite(() => upsertDocEnsureExists(roomId, 'milestones', 'ms-bday-b', fields, fields, user.uid));
      }
    }
  };

  const updatePreference = (role: 'a' | 'b', patch: Partial<PartnerPreferences>) => {
    const idx = role === 'a' ? 0 : 1;
    const prefId = role === 'a' ? 'partner_a' : 'partner_b';
    const nextMerged: PartnerPreferences = { ...data.preferences[idx], ...patch };
    setData((prev) => {
      const nextPrefs: [PartnerPreferences, PartnerPreferences] = [prev.preferences[0], prev.preferences[1]];
      nextPrefs[idx] = { ...nextPrefs[idx], ...patch };
      return { ...prev, preferences: nextPrefs };
    });
    syncWrite(() =>
      upsertDocEnsureExists(
        roomId!,
        'preferences',
        prefId,
        nextMerged as unknown as Record<string, unknown>,
        patch as Record<string, unknown>,
        user!.uid
      )
    );
  };

  const updateGameScore = (gameId: GameId, patch: Partial<GameScore>) => {
    const nextMerged: GameScore = { ...data.gameScores[gameId], ...patch, gameId };
    setData((prev) => ({
      ...prev,
      gameScores: {
        ...prev.gameScores,
        [gameId]: nextMerged,
      },
    }));
    syncWrite(() =>
      upsertDocEnsureExists(
        roomId!,
        'gameScores',
        gameId,
        nextMerged as unknown as Record<string, unknown>,
        patch as Record<string, unknown>,
        user!.uid
      )
    );
  };

  const recordGameOutcome = (
    gameId: GameId,
    outcome: 'a' | 'b' | 'draw' | 'bot',
    bestMoves?: number
  ) => {
    const cur = data.gameScores[gameId];
    const nextBestMoves =
      bestMoves && bestMoves > 0
        ? cur.bestMoves === 0
          ? bestMoves
          : Math.min(cur.bestMoves, bestMoves)
        : cur.bestMoves;
    const patch: Partial<GameScore> = {
      partnerAWins: cur.partnerAWins + (outcome === 'a' ? 1 : 0),
      partnerBWins: cur.partnerBWins + (outcome === 'b' ? 1 : 0),
      drawsOrMatches: cur.drawsOrMatches + (outcome === 'draw' ? 1 : 0),
      roundsPlayed: cur.roundsPlayed + 1,
      bestMoves: nextBestMoves,
    };
    const nextMerged: GameScore = { ...cur, ...patch, gameId };
    setData((prev) => ({
      ...prev,
      gameScores: {
        ...prev.gameScores,
        [gameId]: nextMerged,
      },
    }));
    syncWrite(() =>
      upsertDocEnsureExists(
        roomId!,
        'gameScores',
        gameId,
        nextMerged as unknown as Record<string, unknown>,
        patch as Record<string, unknown>,
        user!.uid
      )
    );
  };

  const handleAdoptPet = (name: string, species: PetSpecies) => {
    const created = createAdoptedPet(name, species, todayIso(), Date.now());
    setData((prev) => ({ ...prev, pet: created }));
    if (user && roomId && !isDemo) {
      syncWrite(() => saveCloudPet(roomId, created, user.uid));
    }
  };

  const handleCarePet = (action: PetActionType, actorRole: 'a' | 'b') => {
    if (!data.pet) return;
    const updated = applyPetCareAction(data.pet, action, actorRole, todayIso(), Date.now());
    setData((prev) => ({ ...prev, pet: updated }));
    if (user && roomId && !isDemo) {
      syncWrite(() => saveCloudPet(roomId, updated, user.uid));
    }
  };

  const handleRenamePet = (name: string) => {
    const trimmed = name.trim().slice(0, 24);
    if (!trimmed || !data.pet) return;
    const updated = { ...data.pet, name: trimmed };
    setData((prev) => ({ ...prev, pet: updated }));
    if (user && roomId && !isDemo) {
      syncWrite(() => saveCloudPet(roomId, updated, user.uid));
    }
  };

  const addDate = (item: Omit<DatePlan, 'id'>) => {
    const created: DatePlan = { id: makeId('date'), ...item };
    setData((prev) => ({ ...prev, dates: [created, ...prev.dates] }));
    syncWrite(() => upsertCloudDoc(roomId!, 'dates', created.id, item as Record<string, unknown>, user!.uid, true));
  };

  const updateDate = (id: string, patch: Partial<DatePlan>) => {
    setData((prev) => ({
      ...prev,
      dates: prev.dates.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    syncWrite(() => upsertCloudDoc(roomId!, 'dates', id, patch as Record<string, unknown>, user!.uid, false));
  };

  const deleteDate = (id: string) => {
    setData((prev) => ({ ...prev, dates: prev.dates.filter((d) => d.id !== id) }));
    syncWrite(() => deleteCloudDoc(roomId!, 'dates', id));
  };

  const addGoal = (item: Omit<SharedGoal, 'id'>) => {
    const created: SharedGoal = { id: makeId('goal'), ...item };
    setData((prev) => ({ ...prev, goals: [created, ...prev.goals] }));
    syncWrite(() => upsertCloudDoc(roomId!, 'goals', created.id, item as Record<string, unknown>, user!.uid, true));
  };

  const updateGoal = (id: string, patch: Partial<SharedGoal>) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    syncWrite(() => upsertCloudDoc(roomId!, 'goals', id, patch as Record<string, unknown>, user!.uid, false));
  };

  const deleteGoal = (id: string) => {
    setData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
    syncWrite(() => deleteCloudDoc(roomId!, 'goals', id));
  };

  const addActivity = (item: Omit<SharedActivity, 'id'>) => {
    const created: SharedActivity = { id: makeId('act'), ...item };
    setData((prev) => ({ ...prev, activities: [...prev.activities, created] }));
    syncWrite(() => upsertCloudDoc(roomId!, 'activities', created.id, item as Record<string, unknown>, user!.uid, true));
  };

  const updateActivity = (id: string, patch: Partial<SharedActivity>) => {
    setData((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    syncWrite(() => upsertCloudDoc(roomId!, 'activities', id, patch as Record<string, unknown>, user!.uid, false));
  };

  const deleteActivity = (id: string) => {
    setData((prev) => ({ ...prev, activities: prev.activities.filter((a) => a.id !== id) }));
    syncWrite(() => deleteCloudDoc(roomId!, 'activities', id));
  };

  const addMilestone = (item: Omit<Milestone, 'id'>) => {
    const created: Milestone = { id: makeId('ms'), ...item };
    setData((prev) => ({ ...prev, milestones: [...prev.milestones, created] }));
    syncWrite(() => upsertCloudDoc(roomId!, 'milestones', created.id, item as Record<string, unknown>, user!.uid, true));
  };

  const deleteMilestone = (id: string) => {
    setData((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== id) }));
    syncWrite(() => deleteCloudDoc(roomId!, 'milestones', id));
  };

  const addMemory = (item: Omit<MemoryItem, 'id'>) => {
    const created: MemoryItem = { id: makeId('mem'), ...item };
    setData((prev) => ({ ...prev, memories: [created, ...prev.memories] }));
    syncWrite(() => upsertCloudDoc(roomId!, 'memories', created.id, item as Record<string, unknown>, user!.uid, true));
  };

  const toggleFavoriteMemory = (id: string) => {
    const target = data.memories.find((m) => m.id === id);
    if (!target) return;
    const nextFav = !target.favorite;
    setData((prev) => ({
      ...prev,
      memories: prev.memories.map((m) => (m.id === id ? { ...m, favorite: nextFav } : m)),
    }));
    syncWrite(() => upsertCloudDoc(roomId!, 'memories', id, { favorite: nextFav }, user!.uid, false));
  };

  const deleteMemory = (id: string) => {
    setData((prev) => ({ ...prev, memories: prev.memories.filter((m) => m.id !== id) }));
    syncWrite(() => deleteCloudDoc(roomId!, 'memories', id));
  };

  const handleCompleteCreatorSetup = async (payload: {
    partnerAName: string;
    partnerABirthday: string;
    relationshipType: RelationshipType;
    anniversaryDate: string;
    favorites: SetupFavoritesDraft;
  }) => {
    if (!user || !roomId) return;
    setIsSyncing(true);
    setAuthError(null);
    try {
      const roomPatch: Partial<CoupleRoom> = {
        partnerAName: payload.partnerAName,
        partnerABirthday: payload.partnerABirthday,
        relationshipType: payload.relationshipType,
        anniversaryDate: payload.anniversaryDate,
        partnerASetupDone: true,
        name: [payload.partnerAName, data.room.partnerBName].filter(Boolean).join(' & ') || payload.partnerAName,
      };
      await updateCloudRoom(roomId, roomPatch);

      const prefA: PartnerPreferences = {
        id: 'partner_a',
        partnerRole: 'a',
        ...payload.favorites,
      };
      await upsertDocEnsureExists(
        roomId,
        'preferences',
        'partner_a',
        prefA as unknown as Record<string, unknown>,
        payload.favorites as unknown as Record<string, unknown>,
        user.uid
      );

      const newMilestones: Milestone[] = [];
      const relTitle =
        payload.relationshipType === 'wedding'
          ? t.relWedding
          : payload.relationshipType === 'dating'
          ? t.relDating
          : payload.relationshipType === 'custom'
          ? t.relCustom
          : t.relAnniversary;
      const msAnniv: Milestone = {
        id: 'ms-shared-start',
        title: relTitle,
        date: payload.anniversaryDate,
        category: 'anniversary',
        recurring: true,
        note: '',
      };
      const msAnnivFields = {
        title: msAnniv.title,
        date: msAnniv.date,
        category: msAnniv.category,
        recurring: msAnniv.recurring,
        note: msAnniv.note,
      };
      await upsertDocEnsureExists(roomId, 'milestones', msAnniv.id, msAnnivFields, msAnnivFields, user.uid);
      newMilestones.push(msAnniv);

      if (payload.partnerABirthday) {
        const msBday: Milestone = {
          id: 'ms-bday-a',
          title: `${payload.partnerAName}`,
          date: payload.partnerABirthday,
          category: 'birthday',
          recurring: true,
          note: t.yourBirthday,
        };
        const msBdayFields = {
          title: msBday.title,
          date: msBday.date,
          category: msBday.category,
          recurring: msBday.recurring,
          note: msBday.note,
        };
        await upsertDocEnsureExists(roomId, 'milestones', msBday.id, msBdayFields, msBdayFields, user.uid);
        newMilestones.push(msBday);
      }

      setData((prev) => ({
        ...prev,
        room: { ...prev.room, ...roomPatch },
        preferences: [prefA, prev.preferences[1]],
        milestones: [...prev.milestones.filter((m) => m.id !== 'ms-shared-start' && m.id !== 'ms-bday-a'), ...newMilestones],
      }));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save setup.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCompletePartnerSetup = async (payload: {
    partnerBName: string;
    partnerBBirthday: string;
    favorites: SetupFavoritesDraft;
  }) => {
    if (!user || !roomId) return;
    setIsSyncing(true);
    setAuthError(null);
    try {
      const roomPatch: Partial<CoupleRoom> = {
        partnerBName: payload.partnerBName,
        partnerBBirthday: payload.partnerBBirthday,
        partnerBSetupDone: true,
        name: [data.room.partnerAName, payload.partnerBName].filter(Boolean).join(' & ') || payload.partnerBName,
      };
      await updateCloudRoom(roomId, roomPatch);

      const prefB: PartnerPreferences = {
        id: 'partner_b',
        partnerRole: 'b',
        ...payload.favorites,
      };
      await upsertDocEnsureExists(
        roomId,
        'preferences',
        'partner_b',
        prefB as unknown as Record<string, unknown>,
        payload.favorites as unknown as Record<string, unknown>,
        user.uid
      );

      const newMilestones: Milestone[] = [];
      if (payload.partnerBBirthday) {
        const msBday: Milestone = {
          id: 'ms-bday-b',
          title: `${payload.partnerBName}`,
          date: payload.partnerBBirthday,
          category: 'birthday',
          recurring: true,
          note: t.partnerBirthday,
        };
        const msBdayFields = {
          title: msBday.title,
          date: msBday.date,
          category: msBday.category,
          recurring: msBday.recurring,
          note: msBday.note,
        };
        await upsertDocEnsureExists(roomId, 'milestones', msBday.id, msBdayFields, msBdayFields, user.uid);
        newMilestones.push(msBday);
      }

      setData((prev) => ({
        ...prev,
        room: { ...prev.room, ...roomPatch },
        preferences: [prev.preferences[0], prefB],
        milestones: [...prev.milestones.filter((m) => m.id !== 'ms-bday-b'), ...newMilestones],
      }));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save setup.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleResetRoom = async () => {
    if (!user || !roomId || isDemo) return;
    setIsSyncing(true);
    setAuthError(null);
    try {
      await resetCloudRoomToBlank(roomId, myRole);
      const refreshed = await loadCloudWorkspace(roomId);
      setData(refreshed);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reset room.');
    } finally {
      setIsSyncing(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f7f5] text-sm text-[#5c5b57]">
        Kindred…
      </div>
    );
  }

  // Clean minimalist login gate with Google Sign-In, clear Room Code join, language switcher, and Live Demo button
  if (!user && !isDemo) {
    return (
      <LoginView
        t={t}
        lang={lang}
        onChangeLang={setLang}
        isSyncing={isSyncing}
        authError={authError}
        onSignIn={handleSignIn}
        onEnterDemo={handleEnterDemo}
      />
    );
  }

  // Waiting briefly for room doc to load right after sign-in
  if (user && !isDemo && !roomId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#f7f7f5] text-sm text-[#5c5b57] px-6 text-center">
        <span className="font-display text-xl text-[#1c1c1a]">Kindred</span>
        {!authError && <span>Connecting…</span>}
        {authError && (
          <div className="max-w-md space-y-4">
            <p className="text-xs text-[#be123c] leading-relaxed">{authError}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void connectUserRoom(user)}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] disabled:opacity-60 cursor-pointer"
              >
                {isSyncing ? '…' : 'Retry'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2 text-xs font-medium text-[#5c5b57] border border-[#e4e3dd] rounded-lg hover:text-[#1c1c1a] cursor-pointer"
              >
                {t.signOut}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Blank-slate initial setup gate for real logged-in accounts (never blocks live demo)
  const needsSetup =
    !isDemo &&
    user &&
    roomId &&
    (myRole === 'a' ? !data.room.partnerASetupDone : !data.room.partnerBSetupDone);

  if (needsSetup) {
    return (
      <SetupView
        room={data.room}
        role={myRole}
        defaultName={user.displayName || ''}
        initialFavorites={myRole === 'a' ? data.preferences[0] : data.preferences[1]}
        lang={lang}
        t={t}
        isSyncing={isSyncing}
        error={authError}
        onChangeLang={setLang}
        onCompleteCreator={handleCompleteCreatorSetup}
        onCompletePartner={handleCompletePartnerSetup}
        onSignOut={handleSignOut}
      />
    );
  }

  const footerCoupleLabel = [data.room.partnerAName, data.room.partnerBName].filter(Boolean).join(' & ');

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5] text-[#1c1c1a]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        userEmail={user?.email || null}
        partnerAName={myRole === 'a' ? data.room.partnerAName : data.room.partnerBName}
        isDemo={isDemo}
        lang={lang}
        t={t}
        onChangeLang={setLang}
        onOpenAccount={() => setRoomModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 md:px-8 py-8 md:py-10">
        {activeTab === 'overview' && (
          <OverviewView
            data={data}
            myRole={myRole}
            isDemo={isDemo}
            t={t}
            onNavigate={handleNavigate}
            onUpdateRoom={updateRoom}
            onUpdatePreference={updatePreference}
            onOpenRoomSettings={() => setRoomModalOpen(true)}
          />
        )}
        {activeTab === 'games' && (
          <GamesView
            room={data.room}
            myRole={myRole}
            userId={user?.uid || null}
            isDemo={isDemo}
            lang={lang}
            t={t}
            scores={data.gameScores}
            onRecordOutcome={recordGameOutcome}
            onUpdateScore={updateGameScore}
          />
        )}
        {activeTab === 'pet' && (
          <PetView
            pet={data.pet}
            room={data.room}
            myRole={myRole}
            isDemo={isDemo}
            t={t}
            onAdoptPet={handleAdoptPet}
            onCarePet={handleCarePet}
            onRenamePet={handleRenamePet}
          />
        )}
        {activeTab === 'planner' && (
          <PlannerView
            data={data}
            subTab={plannerSubTab}
            t={t}
            onChangeSubTab={setPlannerSubTab}
            onAddDate={addDate}
            onUpdateDate={updateDate}
            onDeleteDate={deleteDate}
            onAddGoal={addGoal}
            onUpdateGoal={updateGoal}
            onDeleteGoal={deleteGoal}
            onAddActivity={addActivity}
            onUpdateActivity={updateActivity}
            onDeleteActivity={deleteActivity}
            onAddMilestone={addMilestone}
            onDeleteMilestone={deleteMilestone}
          />
        )}
        {activeTab === 'memories' && (
          <MemoriesView
            memories={data.memories}
            t={t}
            onAddMemory={addMemory}
            onToggleFavorite={toggleFavoriteMemory}
            onDeleteMemory={deleteMemory}
          />
        )}
        {activeTab === 'photobox' && (
          <PhotoboxView
            room={data.room}
            userId={user?.uid || null}
            myName={myRole === 'a' ? data.room.partnerAName : data.room.partnerBName}
            isDemo={isDemo}
            t={t}
            onSaveToWall={addMemory}
          />
        )}
      </main>

      <footer className="border-t border-[#e4e3dd] mt-10">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-5 flex items-center justify-center text-xs text-[#5c5b57]">
          <span>
            Kindred{footerCoupleLabel ? ` · ${footerCoupleLabel}` : ''}
            {isDemo && !user ? ` · ${t.demoModeBadge}` : ''}
          </span>
        </div>
      </footer>

      <RoomModal
        isOpen={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
        room={data.room}
        myRole={myRole}
        userEmail={user?.email || null}
        isDemo={isDemo}
        isSyncing={isSyncing}
        authError={authError}
        lang={lang}
        t={t}
        onChangeLang={setLang}
        onSignIn={handleSignIn}
        onJoinRoomCode={handleJoinRoomCode}
        onSignOut={handleSignOut}
        onExitDemo={handleExitDemo}
        onUpdateRoomDetails={updateRoom}
        onResetRoom={handleResetRoom}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KindredApp />
    </ErrorBoundary>
  );
}
