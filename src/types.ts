export type AppTab = 'overview' | 'games' | 'pet' | 'planner' | 'memories' | 'photobox';

export type PlannerSubTab = 'dates' | 'goals' | 'activities' | 'milestones';

export type GameId =
  | 'would-you-rather'
  | 'memory-match'
  | 'tic-tac-toe'
  | 'question-deck'
  | 'monopoly'
  | 'snakes'
  | 'uno';

export type OnlineGameId = 'uno' | 'monopoly' | 'snakes' | 'tic-tac-toe' | 'memory-match';
export type DuoGameStatus = 'waiting' | 'playing' | 'finished';

export interface DuoGameSession<TState = Record<string, unknown>> {
  code: string;
  gameId: OnlineGameId;
  hostId: string;
  hostName: string;
  hostRole: 'a' | 'b';
  guestId: string;
  guestName: string;
  guestRole: 'a' | 'b';
  status: DuoGameStatus;
  turn: 'A' | 'B';
  winner: 'A' | 'B' | 'draw' | null;
  moveNonce: number;
  state: TState;
}

export type PetSpecies = 'cat' | 'bunny' | 'shiba' | 'frog';
export type PetActionType = 'feed' | 'play' | 'clean' | 'sleep' | 'treat';
export type PetMood = 'ecstatic' | 'happy' | 'okay' | 'hungry' | 'sleepy' | 'sad';
export type PetStage = 'baby' | 'young' | 'adult' | 'thriving';

export interface PetCareLogEntry {
  partnerRole: 'a' | 'b';
  action: PetActionType;
  atMs: number;
}

export interface SharedPet {
  adopted: boolean;
  name: string;
  species: PetSpecies;
  adoptedDate: string; // YYYY-MM-DD
  hunger: number; // 0..100
  happiness: number; // 0..100
  cleanliness: number; // 0..100
  energy: number; // 0..100
  xp: number;
  lastTickMs: number;
  todayDate: string; // YYYY-MM-DD
  partnerACarePoints: number;
  partnerBCarePoints: number;
  partnerAActions: number;
  partnerBActions: number;
  partnerATodayActions: number;
  partnerBTodayActions: number;
  partnerALastActionAt: number;
  partnerBLastActionAt: number;
  recentLog: PetCareLogEntry[]; // bounded <= 8
}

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
  pet?: SharedPet | null;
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
