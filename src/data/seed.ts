import type { CoupleWorkspaceData } from '../types';
import { getRecentDays, todayIso } from '../utils/rules';
import { createSeedDemoPet } from '../utils/pet';

export const EDITORIAL_IMAGES = {
  picnic: '/src/assets/images/hero_couple_picnic_1797923164622.jpg',
  cafe: '/src/assets/images/memory_cafe_morning_1797923164076.jpg',
  beach: '/src/assets/images/memory_sunset_beach_1797923164262.jpg',
  cooking: '/src/assets/images/memory_cooking_night_1797923165072.jpg',
  kyoto: '/src/assets/images/memory_kyoto_walk_1797923164242.jpg',
} as const;

export const MOOD_OPTIONS = [
  'Happy',
  'Grateful',
  'Cozy',
  'Excited',
  'Tired',
  'Missing You',
] as const;

export function createEmptyGameScores(): CoupleWorkspaceData['gameScores'] {
  return {
    'would-you-rather': { id: 'would-you-rather', gameId: 'would-you-rather', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    'memory-match': { id: 'memory-match', gameId: 'memory-match', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    'tic-tac-toe': { id: 'tic-tac-toe', gameId: 'tic-tac-toe', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    'question-deck': { id: 'question-deck', gameId: 'question-deck', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    monopoly: { id: 'monopoly', gameId: 'monopoly', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    snakes: { id: 'snakes', gameId: 'snakes', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
    uno: { id: 'uno', gameId: 'uno', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 0 },
  };
}

export const LEGACY_DEMO_LOVE_NOTE =
  'Picked up your favorite oat cortado beans for tomorrow morning — cannot wait for our Sunday walk.';

export const LEGACY_DEMO_IDS = {
  milestones: new Set(['m-anniv', 'm-kyoto', 'm-bday']),
  dates: new Set(['d-1', 'd-2', 'd-3', 'd-4', 'd-5']),
  goals: new Set(['g-1', 'g-2', 'g-3', 'g-4']),
  activities: new Set(['a-1', 'a-2', 'a-3', 'a-4']),
  memories: new Set(['mem-1', 'mem-2', 'mem-3', 'mem-4', 'mem-5']),
} as const;

export const LEGACY_DEMO_TITLES = {
  milestones: new Map<string, string>([
    ['Our Anniversary', 'Three-hour cliffside coffee & reading morning where it all started.'],
    ['Spring Trip to Kyoto', 'Ryokan night, Nishiki market tasting walk, and film rolls.'],
    ["Maya's Birthday", 'Pottery workshop + tasting menu reservation.'],
  ]),
  dates: new Map<string, string>([
    ['Handmade lemon tagliatelle night', 'Buy fresh basil, semolina flour, and sparklers for dessert.'],
    ['Sunset cliffside thermos picnic', 'Bring wool blanket, sourdough, and the disposable camera.'],
    ['Late-night bookstore & cocoa swap', 'Pick a paperback under $20 for each other without peeking.'],
    ['Wheel-thrown mug pottery class', 'Make matching morning espresso cups.'],
    ['Sunday morning bakery bike loop', 'Cardamom buns + two flat whites by the pier.'],
  ]),
  goals: new Map<string, string>([
    ['Save for Kyoto spring flights & ryokan', '$3,600 / $5,000 tucked into the joint travel jar.'],
    ['Finish our hallway framed film print wall', 'Pick 6 prints from our 2026 folder and order oak frames.'],
    ['Cook 12 new regional recipes together', '7 down — Thai green curry and ramen broth next.'],
    ['Complete a screen-free Sunday every week', 'Hit four straight Sundays in a row.'],
  ]),
  activities: new Set([
    '20-minute evening walk together',
    'Phone-free dinner table',
    'Share one daily gratitude note',
    'Cook a fresh meal at home',
  ]),
  memories: new Map<string, string>([
    ['Coastal hilltop coffee morning', 'Windy hair, chipped enamel kettle, and the quietest view of the bay before anyone else woke up.'],
    ['Slow Saturday lattes & film roll', 'Shared two pistachio croissants and finished the last six frames of Kodak Portra by the window.'],
    ['Low-tide walk at peach sunset', 'Shoes in one hand, laughing at how cold the waves still were in September.'],
    ['First homemade tagliatelle success', 'Flour everywhere on the wooden table and honestly the best dinner we cooked all autumn.'],
    ['Lantern walk under blossoms', 'Already counting down the days until we walk back down this cobblestone lane next spring.'],
  ]),
} as const;

export function isLegacyDemoDoc(
  col: keyof typeof LEGACY_DEMO_IDS,
  id: string,
  title: string,
  noteOrCaption = ''
): boolean {
  if (LEGACY_DEMO_IDS[col].has(id)) return true;
  if (col === 'activities') return LEGACY_DEMO_TITLES.activities.has(title);
  const expected = LEGACY_DEMO_TITLES[col].get(title);
  return expected !== undefined && expected === noteOrCaption;
}

export function isLegacyDemoPreference(pref: {
  coffeeOrder: string;
  comfortMeal: string;
  flowersOrScent: string;
  allergies: string;
  sizes: string;
  wishlist: string;
}): boolean {
  const isMaya =
    pref.coffeeOrder === 'Iced oat cortado, light cinnamon' &&
    pref.comfortMeal === 'Spicy miso ramen with soft egg' &&
    pref.flowersOrScent === 'White ranunculus · cedar & fig' &&
    pref.wishlist === 'Linen apron, paperback poetry, brass candle snuffer';
  const isLeo =
    pref.coffeeOrder === 'Single-origin pour over, black' &&
    pref.comfortMeal === 'Homemade ragu tagliatelle' &&
    pref.flowersOrScent === 'Eucalyptus · bergamot & vetiver' &&
    pref.wishlist === '35mm film pack, ceramic pour-over dripper, jazz vinyl';
  return isMaya || isLeo;
}

export function isLegacyDemoGameScore(score: {
  gameId: string;
  partnerAWins: number;
  partnerBWins: number;
  drawsOrMatches: number;
  bestMoves: number;
  roundsPlayed: number;
}): boolean {
  const fingerprints: Record<string, string> = {
    'would-you-rather': '0|0|5|0|8',
    'memory-match': '2|1|0|10|3',
    'tic-tac-toe': '3|2|1|0|6',
    'question-deck': '0|0|0|0|12',
    monopoly: '1|1|0|0|2',
    snakes: '2|1|0|0|3',
    uno: '1|2|0|0|3',
  };
  const fp = `${score.partnerAWins}|${score.partnerBWins}|${score.drawsOrMatches}|${score.bestMoves}|${score.roundsPlayed}`;
  return fingerprints[score.gameId] === fp;
}

export function isLegacyDemoLoveNote(text: string): boolean {
  return text.trim() === LEGACY_DEMO_LOVE_NOTE;
}

export function createBlankWorkspace(): CoupleWorkspaceData {
  return {
    room: {
      id: '',
      name: 'Our Space',
      ownerId: '',
      partnerAId: '',
      partnerBId: '',
      partnerAName: '',
      partnerBName: '',
      partnerABirthday: '',
      partnerBBirthday: '',
      relationshipType: 'anniversary',
      anniversaryDate: '',
      partnerASetupDone: false,
      partnerBSetupDone: false,
      inviteCode: '',
      partnerAMood: '',
      partnerBMood: '',
      loveNoteText: '',
      loveNoteAuthor: '',
    },
    milestones: [],
    dates: [],
    goals: [],
    activities: [],
    memories: [],
    preferences: [
      { id: 'partner_a', partnerRole: 'a', coffeeOrder: '', comfortMeal: '', flowersOrScent: '', allergies: '', sizes: '', wishlist: '' },
      { id: 'partner_b', partnerRole: 'b', coffeeOrder: '', comfortMeal: '', flowersOrScent: '', allergies: '', sizes: '', wishlist: '' },
    ],
    gameScores: createEmptyGameScores(),
    pet: null,
  };
}

export function createSeedWorkspace(): CoupleWorkspaceData {
  const recent = getRecentDays(7);
  const aStreak = recent.slice(2); // 5 days
  const bStreak = recent.slice(3); // 4 days

  return {
    room: {
      id: 'local-preview',
      name: 'Maya & Leo',
      ownerId: 'local-user',
      partnerAId: 'local-user',
      partnerBId: '',
      partnerAName: 'Maya',
      partnerBName: 'Leo',
      partnerABirthday: '1997-02-18',
      partnerBBirthday: '1996-09-12',
      relationshipType: 'anniversary',
      anniversaryDate: '2023-06-15',
      partnerASetupDone: true,
      partnerBSetupDone: true,
      inviteCode: 'KND-2406',
      partnerAMood: 'Grateful',
      partnerBMood: 'Cozy',
      loveNoteText: 'Picked up your favorite oat cortado beans for tomorrow morning — cannot wait for our Sunday walk.',
      loveNoteAuthor: 'Leo',
    },
    milestones: [
      {
        id: 'm-anniv',
        title: 'Our Anniversary',
        date: '2023-06-15',
        category: 'anniversary',
        recurring: true,
        note: 'Three-hour cliffside coffee & reading morning where it all started.',
      },
      {
        id: 'm-kyoto',
        title: 'Spring Trip to Kyoto',
        date: '2027-04-02',
        category: 'trip',
        recurring: false,
        note: 'Ryokan night, Nishiki market tasting walk, and film rolls.',
      },
      {
        id: 'm-bday',
        title: "Maya's Birthday",
        date: '2027-02-18',
        category: 'birthday',
        recurring: true,
        note: 'Pottery workshop + tasting menu reservation.',
      },
    ],
    dates: [
      {
        id: 'd-1',
        title: 'Handmade lemon tagliatelle night',
        vibe: 'foodie',
        budget: '$',
        status: 'planned',
        plannedDate: '2026-12-26',
        location: 'Our kitchen',
        notes: 'Buy fresh basil, semolina flour, and sparklers for dessert.',
      },
      {
        id: 'd-2',
        title: 'Sunset cliffside thermos picnic',
        vibe: 'outdoors',
        budget: 'Free',
        status: 'idea',
        plannedDate: '',
        location: 'Lands End overlook',
        notes: 'Bring wool blanket, sourdough, and the disposable camera.',
      },
      {
        id: 'd-3',
        title: 'Late-night bookstore & cocoa swap',
        vibe: 'cozy',
        budget: '$$',
        status: 'idea',
        plannedDate: '',
        location: 'City Lights area',
        notes: 'Pick a paperback under $20 for each other without peeking.',
      },
      {
        id: 'd-4',
        title: 'Wheel-thrown mug pottery class',
        vibe: 'creative',
        budget: '$$$',
        status: 'idea',
        plannedDate: '',
        location: 'Sunnyside Ceramics Studio',
        notes: 'Make matching morning espresso cups.',
      },
      {
        id: 'd-5',
        title: 'Sunday morning bakery bike loop',
        vibe: 'adventure',
        budget: '$',
        status: 'completed',
        plannedDate: '2026-12-14',
        location: 'Harbor path',
        notes: 'Cardamom buns + two flat whites by the pier.',
      },
    ],
    goals: [
      {
        id: 'g-1',
        title: 'Save for Kyoto spring flights & ryokan',
        category: 'travel',
        progress: 72,
        ownerLabel: 'Both',
        targetDate: '2027-03-01',
        completed: false,
        notes: '$3,600 / $5,000 tucked into the joint travel jar.',
      },
      {
        id: 'g-2',
        title: 'Finish our hallway framed film print wall',
        category: 'home',
        progress: 45,
        ownerLabel: 'Both',
        targetDate: '2027-01-30',
        completed: false,
        notes: 'Pick 6 prints from our 2026 folder and order oak frames.',
      },
      {
        id: 'g-3',
        title: 'Cook 12 new regional recipes together',
        category: 'fun',
        progress: 58,
        ownerLabel: 'Both',
        targetDate: '2027-06-15',
        completed: false,
        notes: '7 down — Thai green curry and ramen broth next.',
      },
      {
        id: 'g-4',
        title: 'Complete a screen-free Sunday every week',
        category: 'wellness',
        progress: 100,
        ownerLabel: 'Both',
        targetDate: '2026-12-01',
        completed: true,
        notes: 'Hit four straight Sundays in a row.',
      },
    ],
    activities: [
      {
        id: 'a-1',
        title: '20-minute evening walk together',
        cadence: 'daily',
        category: 'wellness',
        partnerADates: aStreak,
        partnerBDates: aStreak,
      },
      {
        id: 'a-2',
        title: 'Phone-free dinner table',
        cadence: 'daily',
        category: 'connection',
        partnerADates: recent.slice(1),
        partnerBDates: recent.slice(1),
      },
      {
        id: 'a-3',
        title: 'Share one daily gratitude note',
        cadence: 'daily',
        category: 'connection',
        partnerADates: bStreak,
        partnerBDates: recent.slice(4),
      },
      {
        id: 'a-4',
        title: 'Cook a fresh meal at home',
        cadence: 'weekly',
        category: 'home',
        partnerADates: [recent[1], recent[5]],
        partnerBDates: [recent[1], recent[5]],
      },
    ],
    memories: [
      {
        id: 'mem-1',
        title: 'Coastal hilltop coffee morning',
        caption: 'Windy hair, chipped enamel kettle, and the quietest view of the bay before anyone else woke up.',
        date: '2026-10-18',
        location: 'Big Sur Coast',
        tag: 'milestone',
        imageUrl: EDITORIAL_IMAGES.picnic,
        favorite: true,
        isPhotobox: false,
      },
      {
        id: 'mem-2',
        title: 'Slow Saturday lattes & film roll',
        caption: 'Shared two pistachio croissants and finished the last six frames of Kodak Portra by the window.',
        date: '2026-11-08',
        location: 'North Beach Cafe',
        tag: 'everyday',
        imageUrl: EDITORIAL_IMAGES.cafe,
        favorite: true,
        isPhotobox: false,
      },
      {
        id: 'mem-3',
        title: 'Low-tide walk at peach sunset',
        caption: 'Shoes in one hand, laughing at how cold the waves still were in September.',
        date: '2026-09-22',
        location: 'Carmel Beach',
        tag: 'date',
        imageUrl: EDITORIAL_IMAGES.beach,
        favorite: false,
        isPhotobox: false,
      },
      {
        id: 'mem-4',
        title: 'First homemade tagliatelle success',
        caption: 'Flour everywhere on the wooden table and honestly the best dinner we cooked all autumn.',
        date: '2026-12-03',
        location: 'Home Kitchen',
        tag: 'date',
        imageUrl: EDITORIAL_IMAGES.cooking,
        favorite: true,
        isPhotobox: false,
      },
      {
        id: 'mem-5',
        title: 'Lantern walk under blossoms',
        caption: 'Already counting down the days until we walk back down this cobblestone lane next spring.',
        date: '2026-04-06',
        location: 'Higashiyama, Kyoto',
        tag: 'travel',
        imageUrl: EDITORIAL_IMAGES.kyoto,
        favorite: true,
        isPhotobox: false,
      },
    ],
    preferences: [
      {
        id: 'partner_a',
        partnerRole: 'a',
        coffeeOrder: 'Iced oat cortado, light cinnamon',
        comfortMeal: 'Spicy miso ramen with soft egg',
        flowersOrScent: 'White ranunculus · cedar & fig',
        allergies: 'Shellfish',
        sizes: 'Ring 6 · Sweater M · Shoe 8',
        wishlist: 'Linen apron, paperback poetry, brass candle snuffer',
      },
      {
        id: 'partner_b',
        partnerRole: 'b',
        coffeeOrder: 'Single-origin pour over, black',
        comfortMeal: 'Homemade ragu tagliatelle',
        flowersOrScent: 'Eucalyptus · bergamot & vetiver',
        allergies: 'None',
        sizes: 'Ring 9.5 · Shirt L · Shoe 10.5',
        wishlist: '35mm film pack, ceramic pour-over dripper, jazz vinyl',
      },
    ],
    gameScores: {
      'would-you-rather': { id: 'would-you-rather', gameId: 'would-you-rather', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 5, bestMoves: 0, roundsPlayed: 8 },
      'memory-match': { id: 'memory-match', gameId: 'memory-match', partnerAWins: 2, partnerBWins: 1, drawsOrMatches: 0, bestMoves: 10, roundsPlayed: 3 },
      'tic-tac-toe': { id: 'tic-tac-toe', gameId: 'tic-tac-toe', partnerAWins: 3, partnerBWins: 2, drawsOrMatches: 1, bestMoves: 0, roundsPlayed: 6 },
      'question-deck': { id: 'question-deck', gameId: 'question-deck', partnerAWins: 0, partnerBWins: 0, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 12 },
      monopoly: { id: 'monopoly', gameId: 'monopoly', partnerAWins: 1, partnerBWins: 1, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 2 },
      snakes: { id: 'snakes', gameId: 'snakes', partnerAWins: 2, partnerBWins: 1, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 3 },
      uno: { id: 'uno', gameId: 'uno', partnerAWins: 1, partnerBWins: 2, drawsOrMatches: 0, bestMoves: 0, roundsPlayed: 3 },
    },
    pet: createSeedDemoPet(todayIso()),
  };
}
