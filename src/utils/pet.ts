// Pure Tamagotchi-style virtual pet logic & couple care leaderboard calculations

import type { PetActionType, PetMood, PetSpecies, PetStage, SharedPet } from '../types';

export const PET_SPECIES_LIST: readonly PetSpecies[] = ['cat', 'bunny', 'shiba', 'frog'] as const;
export const PET_ACTION_LIST: readonly PetActionType[] = ['feed', 'play', 'clean', 'sleep', 'treat'] as const;

export const MAX_PET_LOG = 8;

// Hourly decay rates (gentle enough for long-distance couples across timezones)
const HUNGER_DECAY_PER_HR = 2.6;
const HAPPINESS_DECAY_PER_HR = 2.0;
const CLEANLINESS_DECAY_PER_HR = 1.6;
const ENERGY_DECAY_PER_HR = 1.4;

export interface PetActionEffect {
  hunger: number;
  happiness: number;
  cleanliness: number;
  energy: number;
  xp: number;
  carePoints: number;
}

export const PET_ACTION_EFFECTS: Record<PetActionType, PetActionEffect> = {
  feed: { hunger: 28, happiness: 6, cleanliness: -3, energy: 4, xp: 12, carePoints: 10 },
  play: { hunger: -6, happiness: 28, cleanliness: -6, energy: -10, xp: 16, carePoints: 12 },
  clean: { hunger: 0, happiness: 8, cleanliness: 36, energy: -2, xp: 11, carePoints: 10 },
  sleep: { hunger: -3, happiness: 6, cleanliness: 0, energy: 38, xp: 10, carePoints: 8 },
  treat: { hunger: 14, happiness: 20, cleanliness: 2, energy: 6, xp: 20, carePoints: 15 },
};

function clampStat(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function createAdoptedPet(
  name: string,
  species: PetSpecies,
  todayIsoStr: string,
  nowMs: number = Date.now()
): SharedPet {
  return {
    adopted: true,
    name: name.trim().slice(0, 24) || 'Mochi',
    species,
    adoptedDate: todayIsoStr,
    hunger: 78,
    happiness: 82,
    cleanliness: 85,
    energy: 80,
    xp: 0,
    lastTickMs: nowMs,
    todayDate: todayIsoStr,
    partnerACarePoints: 0,
    partnerBCarePoints: 0,
    partnerAActions: 0,
    partnerBActions: 0,
    partnerATodayActions: 0,
    partnerBTodayActions: 0,
    partnerALastActionAt: 0,
    partnerBLastActionAt: 0,
    recentLog: [],
  };
}

export function createSeedDemoPet(todayIsoStr: string, nowMs: number = Date.now()): SharedPet {
  return {
    adopted: true,
    name: 'Mochi',
    species: 'shiba',
    adoptedDate: '2026-11-12',
    hunger: 68,
    happiness: 74,
    cleanliness: 79,
    energy: 72,
    xp: 185,
    lastTickMs: nowMs - 2 * 60 * 60 * 1000,
    todayDate: todayIsoStr,
    partnerACarePoints: 142,
    partnerBCarePoints: 128,
    partnerAActions: 13,
    partnerBActions: 12,
    partnerATodayActions: 2,
    partnerBTodayActions: 1,
    partnerALastActionAt: nowMs - 55 * 60 * 1000,
    partnerBLastActionAt: nowMs - 3 * 60 * 60 * 1000,
    recentLog: [
      { partnerRole: 'a', action: 'feed', atMs: nowMs - 55 * 60 * 1000 },
      { partnerRole: 'b', action: 'play', atMs: nowMs - 3 * 60 * 60 * 1000 },
      { partnerRole: 'a', action: 'clean', atMs: nowMs - 7 * 60 * 60 * 1000 },
      { partnerRole: 'b', action: 'treat', atMs: nowMs - 20 * 60 * 60 * 1000 },
    ],
  };
}

export interface DecayedPetStats {
  hunger: number;
  happiness: number;
  cleanliness: number;
  energy: number;
  overallHealth: number;
  mood: PetMood;
  level: number;
  stage: PetStage;
  xpInLevel: number;
  xpForNextLevel: number;
}

export function computePetLevel(xp: number): { level: number; stage: PetStage; xpInLevel: number; xpForNextLevel: number } {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpForNextLevel = 100;
  const level = Math.floor(safeXp / xpForNextLevel) + 1;
  const xpInLevel = safeXp % xpForNextLevel;
  const stage: PetStage =
    level >= 10 ? 'thriving' : level >= 5 ? 'adult' : level >= 2 ? 'young' : 'baby';
  return { level, stage, xpInLevel, xpForNextLevel };
}

export function computePetMood(stats: {
  hunger: number;
  happiness: number;
  cleanliness: number;
  energy: number;
}): PetMood {
  const avg = (stats.hunger + stats.happiness + stats.cleanliness + stats.energy) / 4;
  if (stats.hunger < 30 && stats.hunger <= stats.energy && stats.hunger <= stats.happiness) return 'hungry';
  if (stats.energy < 28 && stats.energy <= stats.happiness) return 'sleepy';
  if (avg < 35) return 'sad';
  if (avg >= 82 && stats.hunger >= 70 && stats.happiness >= 75) return 'ecstatic';
  if (avg >= 60) return 'happy';
  return 'okay';
}

export function computeDecayedPetStats(pet: SharedPet, nowMs: number = Date.now()): DecayedPetStats {
  const elapsedHours = Math.max(0, Math.min(72, (nowMs - pet.lastTickMs) / (1000 * 60 * 60)));
  const hunger = clampStat(pet.hunger - elapsedHours * HUNGER_DECAY_PER_HR);
  const happiness = clampStat(pet.happiness - elapsedHours * HAPPINESS_DECAY_PER_HR);
  const cleanliness = clampStat(pet.cleanliness - elapsedHours * CLEANLINESS_DECAY_PER_HR);
  const energy = clampStat(pet.energy - elapsedHours * ENERGY_DECAY_PER_HR);
  const overallHealth = Math.round((hunger + happiness + cleanliness + energy) / 4);
  const mood = computePetMood({ hunger, happiness, cleanliness, energy });
  const levelInfo = computePetLevel(pet.xp);

  return {
    hunger,
    happiness,
    cleanliness,
    energy,
    overallHealth,
    mood,
    ...levelInfo,
  };
}

export function applyPetCareAction(
  pet: SharedPet,
  action: PetActionType,
  partnerRole: 'a' | 'b',
  todayIsoStr: string,
  nowMs: number = Date.now()
): SharedPet {
  const decayed = computeDecayedPetStats(pet, nowMs);
  const fx = PET_ACTION_EFFECTS[action];

  const isNewDay = pet.todayDate !== todayIsoStr;
  const baseAToday = isNewDay ? 0 : pet.partnerATodayActions;
  const baseBToday = isNewDay ? 0 : pet.partnerBTodayActions;

  const nextLog = [{ partnerRole, action, atMs: nowMs }, ...(pet.recentLog || [])].slice(0, MAX_PET_LOG);

  return {
    ...pet,
    hunger: clampStat(decayed.hunger + fx.hunger),
    happiness: clampStat(decayed.happiness + fx.happiness),
    cleanliness: clampStat(decayed.cleanliness + fx.cleanliness),
    energy: clampStat(decayed.energy + fx.energy),
    xp: Math.max(0, Math.min(100000, pet.xp + fx.xp)),
    lastTickMs: nowMs,
    todayDate: todayIsoStr,
    partnerACarePoints: Math.min(1000000, pet.partnerACarePoints + (partnerRole === 'a' ? fx.carePoints : 0)),
    partnerBCarePoints: Math.min(1000000, pet.partnerBCarePoints + (partnerRole === 'b' ? fx.carePoints : 0)),
    partnerAActions: Math.min(100000, pet.partnerAActions + (partnerRole === 'a' ? 1 : 0)),
    partnerBActions: Math.min(100000, pet.partnerBActions + (partnerRole === 'b' ? 1 : 0)),
    partnerATodayActions: Math.min(1000, baseAToday + (partnerRole === 'a' ? 1 : 0)),
    partnerBTodayActions: Math.min(1000, baseBToday + (partnerRole === 'b' ? 1 : 0)),
    partnerALastActionAt: partnerRole === 'a' ? nowMs : pet.partnerALastActionAt,
    partnerBLastActionAt: partnerRole === 'b' ? nowMs : pet.partnerBLastActionAt,
    recentLog: nextLog,
  };
}

export interface PetCareComparison {
  leader: 'a' | 'b' | 'tie' | 'none';
  shareAPercent: number;
  shareBPercent: number;
  todayA: number;
  todayB: number;
  totalPoints: number;
  bothCaredToday: boolean;
}

export function computePetCareComparison(pet: SharedPet, todayIsoStr: string): PetCareComparison {
  const totalPoints = pet.partnerACarePoints + pet.partnerBCarePoints;
  const isNewDay = pet.todayDate !== todayIsoStr;
  const todayA = isNewDay ? 0 : pet.partnerATodayActions;
  const todayB = isNewDay ? 0 : pet.partnerBTodayActions;

  if (totalPoints === 0) {
    return {
      leader: 'none',
      shareAPercent: 50,
      shareBPercent: 50,
      todayA,
      todayB,
      totalPoints: 0,
      bothCaredToday: false,
    };
  }

  const shareAPercent = Math.round((pet.partnerACarePoints / totalPoints) * 100);
  const shareBPercent = 100 - shareAPercent;
  const leader: PetCareComparison['leader'] =
    pet.partnerACarePoints > pet.partnerBCarePoints
      ? 'a'
      : pet.partnerBCarePoints > pet.partnerACarePoints
      ? 'b'
      : 'tie';

  return {
    leader,
    shareAPercent,
    shareBPercent,
    todayA,
    todayB,
    totalPoints,
    bothCaredToday: todayA > 0 && todayB > 0,
  };
}
