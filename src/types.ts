export type AppTab = 'overview' | 'games' | 'planner' | 'memories' | 'photobox';

export type PlannerSubTab = 'dates' | 'goals' | 'activities' | 'milestones';

export type GameId =
  | 'would-you-rather'
  | 'memory-match'
  | 'tic-tac-toe'
  | 'question-deck'
  | 'monopoly'
  | 'snakes'
  | 'uno';

export type RelationshipType = 'dating' | 'anniversary' | 'wedding' | 'custom';

export type DateVibe = 'cozy' | 'outdoors' | 'foodie' | 'creative' | 'adventure';
export type DateBudget = 'Free' | '$' | '$$' | '$$$';
export type DateStatus = 'idea' | 'planned' | 'completed';

export type GoalCategory = 'travel' | 'home' | 'finance' | 'wellness' | 'fun';
export type GoalOwner = 'Both' | 'Partner A' | 'Partner B';

export type ActivityCadence = 'daily' | 'weekly';
export type ActivityCategory = 'connection' | 'wellness' | 'home' | 'play';

export type MemoryTag = 'travel' | 'everyday' | 'date' | 'photobox' | 'milestone';
export type MilestoneCategory = 'anniversary' | 'trip' | 'birthday' | 'milestone';

export interface CoupleRoom {
  id: string;
  name: string;
  ownerId: string;
  partnerAId: string;
  partnerBId: string;
  partnerAName: string;
  partnerBName: string;
  partnerABirthday: string; // '' or YYYY-MM-DD
  partnerBBirthday: string; // '' or YYYY-MM-DD
  relationshipType: RelationshipType;
  anniversaryDate: string; // YYYY-MM-DD
  partnerASetupDone: boolean;
  partnerBSetupDone: boolean;
  inviteCode: string;
  partnerAMood: string;
  partnerBMood: string;
  loveNoteText: string;
  loveNoteAuthor: string;
}

export interface Milestone {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: MilestoneCategory;
  recurring: boolean;
  note: string;
}

export interface DatePlan {
  id: string;
  title: string;
  vibe: DateVibe;
  budget: DateBudget;
  status: DateStatus;
  plannedDate: string;
  location: string;
  notes: string;
}

export interface SharedGoal {
  id: string;
  title: string;
  category: GoalCategory;
  progress: number;
  ownerLabel: GoalOwner;
  targetDate: string;
  completed: boolean;
  notes: string;
}

export interface SharedActivity {
  id: string;
  title: string;
  cadence: ActivityCadence;
  category: ActivityCategory;
  partnerADates: string[]; // YYYY-MM-DD strings
  partnerBDates: string[];
}

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  date: string; // YYYY-MM-DD
  location: string;
  tag: MemoryTag;
  imageUrl: string;
  favorite: boolean;
  isPhotobox: boolean;
}

export interface PartnerPreferences {
  id: string;
  partnerRole: 'a' | 'b';
  coffeeOrder: string;
  comfortMeal: string;
  flowersOrScent: string;
  allergies: string;
  sizes: string;
  wishlist: string;
}

export interface GameScore {
  id: GameId;
  gameId: GameId;
  partnerAWins: number;
  partnerBWins: number;
  drawsOrMatches: number;
  bestMoves: number;
  roundsPlayed: number;
}

export interface CoupleWorkspaceData {
  room: CoupleRoom;
  milestones: Milestone[];
  dates: DatePlan[];
  goals: SharedGoal[];
  activities: SharedActivity[];
  memories: MemoryItem[];
  preferences: [PartnerPreferences, PartnerPreferences];
  gameScores: Record<GameId, GameScore>;
}

export type PhotoboxFilterId = 'original' | 'warm' | 'bw' | 'rose' | 'vintage';
export type PhotoboxFrameId = 'white' | 'obsidian' | 'blush' | 'sage';
export type PhotoboxLayoutId = 'strip' | 'grid';
export type DuoPhotoboxStatus = 'waiting' | 'ready' | 'counting' | 'done';

export interface DuoPhotoboxSession {
  code: string;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  status: DuoPhotoboxStatus;
  countdownSec: 2 | 5 | 10 | 15 | 30;
  mode: 'sequence' | 'single';
  currentSlot: number;
  captureAtMs: number;
  triggerNonce: number;
  filterId: PhotoboxFilterId;
  layout: PhotoboxLayoutId;
  frameId: PhotoboxFrameId;
  caption: string;
  subtext?: string;
}

export interface DuoPhotoboxFrame {
  id: string;
  role: 'host' | 'guest';
  slot: number;
  imageUrl: string;
}

