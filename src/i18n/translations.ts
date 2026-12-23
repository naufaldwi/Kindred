export type LanguageCode = 'en' | 'id' | 'es' | 'ja';

export const LANGUAGE_OPTIONS: ReadonlyArray<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'es', label: 'Español' },
  { code: 'ja', label: '日本語' },
];

export interface TranslationDict {
  // Brand & Nav
  navOverview: string;
  navGames: string;
  navPlanner: string;
  navMemories: string;
  navPhotobox: string;
  navPlannerShort: string;
  signIn: string;
  roomLabel: string;
  demoModeBadge: string;
  exitDemo: string;
  language: string;

  // Login screen
  loginTagline: string;
  continueGoogle: string;
  orJoinPartner: string;
  roomCodeLabel: string;
  roomCodePlaceholder: string;
  roomCodeHelp: string;
  joinRoom: string;
  tryLiveDemo: string;
  invalidRoomCode: string;
  signInToJoinHint: string;

  // Initial Setup screen (blank slate)
  setupCreatorTitle: string;
  setupCreatorSubtitle: string;
  setupPartnerTitle: string;
  setupPartnerSubtitle: string;
  yourName: string;
  yourBirthday: string;
  relationshipTypeLabel: string;
  relDating: string;
  relAnniversary: string;
  relWedding: string;
  relCustom: string;
  startDateLabel: string;
  sharedDatesLockedNote: string;
  finishSetup: string;
  setupErrorName: string;
  setupErrorDate: string;
  waitingForPartner: string;
  partnerBirthday: string;

  // Dashboard / Overview
  togetherSince: string;
  daysTogether: string;
  nextAnniversary: string;
  nextWedding: string;
  nextDating: string;
  todayWord: string;
  passedWord: string;
  sharedGoals: string;
  bestStreak: string;
  dailyCheckIn: string;
  quickMoodSubtitle: string;
  thinkingOfYou: string;
  nudgeSent: string;
  nudgeMessage: string;
  currentMood: string;
  moods: Record<'Happy' | 'Grateful' | 'Cozy' | 'Excited' | 'Tired' | 'Missing You', string>;
  pinnedLoveNote: string;
  loveNotePlaceholder: string;
  pinNote: string;
  notePinned: string;
  signedBy: string;
  yourRoomCode: string;
  copyCode: string;
  copied: string;
  nextDate: string;
  upcomingMilestone: string;
  memoryWall: string;
  keepsakes: string;
  openDatePlanner: string;
  manageCountdowns: string;
  browseMemories: string;
  openPhotobox: string;
  playGames: string;
  knowMe: string;
  showFavorites: string;
  hideFavorites: string;
  editFavorites: string;
  cancel: string;
  saveFavorites: string;
  prefCoffee: string;
  prefMeal: string;
  prefScent: string;
  prefAllergies: string;
  prefSizes: string;
  prefWishlist: string;
  emptyNone: string;
  emptyAddFirstDate: string;
  emptyAddFirstMemory: string;
  emptyAddFirstMilestone: string;
  notSetYet: string;

  // Games
  gamesTitle: string;
  soundOn: string;
  soundOff: string;
  scoreboard: string;
  heartsLabel: string;
  starsLabel: string;
  gameWyr: string;
  gameWyrSub: string;
  gameMemory: string;
  gameMemorySub: string;
  gameTtt: string;
  gameTttSub: string;
  gameQuestions: string;
  gameQuestionsSub: string;
  gameMonopoly: string;
  gameMonopolySub: string;
  gameSnakes: string;
  gameSnakesSub: string;
  gameUno: string;
  gameUnoSub: string;
  rollDice: string;
  buyProperty: string;
  skipBuy: string;
  endTurn: string;
  newGame: string;
  restart: string;
  playAgain: string;
  turnLabel: string;
  winsLabel: string;
  twoPlayers: string;
  vsBot: string;
  botName: string;
  movesLabel: string;
  tieGame: string;
  friendlyDraw: string;

  // WYR / Question Deck
  wyrWhichOne: string;
  wyrOption: string;
  wyrSecretTurn: string;
  wyrPassTurn: string;
  wyrExactMatch: string;
  wyrDifferent: string;
  wyrBoth: string;
  wyrPickedBy: string;
  wyrTapLock: string;
  wyrHiddenHint: string;
  wyrMatchMsg: string;
  wyrDebateMsg: string;
  wyrNextPrompt: string;
  wyrPromptOf: string;
  qAll: string;
  qRomantic: string;
  qFun: string;
  qDeep: string;
  qFuture: string;
  qCardOf: string;
  qFollowUp: string;
  qTapFollowUp: string;
  qFollowUpBody: string;
  qShuffle: string;
  qNextCard: string;
  memoryLabels: Record<'coffee' | 'compass' | 'camera' | 'music' | 'moon' | 'utensils', string>;

  // Monopoly & Snakes & UNO
  roundLabel: string;
  propsLabel: string;
  netWorthLabel: string;
  monopolyStartMsg: string;
  monopolySpace: Record<string, string>;
  monopolyCard: Record<string, string>;
  monopolyRolled: string;
  monopolyBuyOffer: string;
  monopolyCantAfford: string;
  monopolyPaidRent: string;
  monopolyOwnSpot: string;
  monopolyPaidTax: string;
  monopolyBought: string;
  monopolyPassed: string;
  monopolyWinBankrupt: string;
  monopolyWinMajority: string;
  monopolyWinNetWorth: string;
  snakesStartMsg: string;
  snakesRolled: string;
  snakesLadder: string;
  snakesSnake: string;
  snakesWin: string;
  unoDrawCard: string;
  unoPassTurn: string;
  unoChooseColor: string;
  unoCardsLeft: string;
  unoPassDevice: string;
  unoRevealHand: string;
  unoShout: string;
  unoStartMsg: string;
  unoPlayed: string;
  unoSkipped: string;
  unoDrew2: string;
  unoDrew4: string;
  unoDrew: string;
  unoPassed: string;
  unoWins: string;
  unoColorRed: string;
  unoColorYellow: string;
  unoColorGreen: string;
  unoColorBlue: string;

  // Planner
  plannerTitle: string;
  plannerSubtitle: string;
  tabDates: string;
  tabGoals: string;
  tabActivities: string;
  tabMilestones: string;
  filterAllVibes: string;
  filterAnyBudget: string;
  vibeCozy: string;
  vibeOutdoors: string;
  vibeFoodie: string;
  vibeCreative: string;
  vibeAdventure: string;
  budgetFree: string;
  statusIdea: string;
  statusPlanned: string;
  statusCompleted: string;
  pickDateForUs: string;
  tonightsPick: string;
  scheduleToday: string;
  noDatesYet: string;
  addDateHeading: string;
  fieldTitle: string;
  dateTitlePh: string;
  fieldVibe: string;
  fieldBudget: string;
  fieldLocationOpt: string;
  dateLocPh: string;
  fieldPlannedDateOpt: string;
  saveDateBtn: string;
  errDateTitle: string;
  allFilter: string;
  catTravel: string;
  catHome: string;
  catFinance: string;
  catWellness: string;
  catFun: string;
  overallLabel: string;
  noGoalsYet: string;
  targetLabel: string;
  addGoalHeading: string;
  goalTitlePh: string;
  fieldCategory: string;
  fieldOwner: string;
  ownerBoth: string;
  fieldTargetDateOpt: string;
  addGoalBtn: string;
  errGoalTitle: string;
  noActivitiesYet: string;
  cadenceDaily: string;
  cadenceWeekly: string;
  addRitualHeading: string;
  actNameLabel: string;
  actNamePh: string;
  fieldCadence: string;
  addActBtn: string;
  errActTitle: string;
  noMilestonesYet: string;
  catAnniversary: string;
  catTrip: string;
  catBirthday: string;
  catMilestone: string;
  repeatsYearly: string;
  addCountdownHeading: string;
  msTitlePh: string;
  fieldDate: string;
  repeatYearlyCheck: string;
  fieldNoteOpt: string;
  msNotePh: string;
  saveCountdownBtn: string;
  errMsTitle: string;
  errMsDate: string;

  // Memories
  memoriesTitle: string;
  memoriesSubtitle: string;
  addMemory: string;
  filterFavorites: string;
  tagDate: string;
  tagTravel: string;
  tagEveryday: string;
  tagPhotobox: string;
  tagMilestone: string;
  noMemoriesYet: string;
  noMemoriesSub: string;
  favorite: string;
  favorited: string;
  saveAsFavorite: string;
  addMemoryHeading: string;
  uploadPhotoLabel: string;
  orPickSample: string;
  memTitlePh: string;
  fieldTag: string;
  fieldLocation: string;
  memLocPh: string;
  fieldCaption: string;
  memCaptionPh: string;
  saveMemoryBtn: string;
  errMemTitle: string;
  errMemImage: string;
  errMemTooBig: string;
  errMemInvalid: string;

  // Photobox
  photoboxTitle: string;
  photoboxReadyMsg: string;
  photoboxNoCamMsg: string;
  photoboxCamLiveMsg: string;
  photoboxCamSkipMsg: string;
  photoboxCamPausedMsg: string;
  enableWebcam: string;
  pauseCamera: string;
  liveWebcamBadge: string;
  studioReelBadge: string;
  frameLabel: string;
  shoot4Frames: string;
  instantStrip: string;
  snap1: string;
  clearBtn: string;
  layoutLabel: string;
  layoutStrip: string;
  layoutGrid: string;
  stripCaptionLabel: string;
  filmFilterLabel: string;
  paperFrameLabel: string;
  saveToWall: string;
  downloadJpg: string;
  savedToWallToast: string;
  filterOriginal: string;
  filterWarm: string;
  filterBw: string;
  filterRose: string;
  filterVintage: string;
  frameWhite: string;
  frameObsidian: string;
  frameBlush: string;
  frameSage: string;
  photoboxModeLabel: string;
  modeSolo: string;
  modeDuo: string;
  countdownLabel: string;
  cancelTimer: string;
  duoSubtitle: string;
  duoHostHeading: string;
  duoHostDesc: string;
  duoHostBtn: string;
  duoJoinHeading: string;
  duoJoinDesc: string;
  duoCodePlaceholder: string;
  duoJoinBtn: string;
  duoSessionCode: string;
  duoWaitingPartner: string;
  duoPartnerConnected: string;
  duoHostRole: string;
  duoGuestRole: string;
  duoLeaveBtn: string;
  duoEndBtn: string;
  duoStart4Shot: string;
  duoSnap1Shot: string;
  duoErrInvalid: string;
  duoErrNotFound: string;
  duoErrFull: string;
  duoDemoHint: string;
  duoWaitingFrame: string;
  duoHostControlledNote: string;
  duoSyncedNotice: string;
  duoSessionEnded: string;
  stripSubtextLabel: string;
  stripCaptionPh: string;
  stripSubtextPh: string;
  presetDate: string;
  presetDayWord: string;
  presetHide: string;
  tapToEditText: string;
  doneEditing: string;

  // Online 2-device multiplayer games
  navPet: string;
  onlineMode: string;
  passAndPlayMode: string;
  onlineHostTitle: string;
  onlineHostDesc: string;
  onlineCreateBtn: string;
  onlineJoinTitle: string;
  onlineJoinDesc: string;
  onlineJoinBtn: string;
  onlineCodePlaceholder: string;
  onlineWaitingPartner: string;
  onlineConnected: string;
  onlineYourTurn: string;
  onlineWaitingMove: string;
  onlineOpponentCards: string;
  onlineLeaveBtn: string;
  onlineSessionEnded: string;
  onlineWrongGame: string;
  onlineDemoHint: string;
  onlineBothReady: string;
  onlineRematch: string;

  // Shared Couple Pet (Tamagotchi)
  petTitle: string;
  petSubtitle: string;
  petAdoptTitle: string;
  petAdoptSubtitle: string;
  petNameLabel: string;
  petNamePlaceholder: string;
  petSpeciesLabel: string;
  petAdoptBtn: string;
  petSpeciesCat: string;
  petSpeciesBunny: string;
  petSpeciesShiba: string;
  petSpeciesFrog: string;
  petMoodLabel: string;
  petMoodEcstatic: string;
  petMoodHappy: string;
  petMoodOkay: string;
  petMoodHungry: string;
  petMoodSleepy: string;
  petMoodSad: string;
  petStageBaby: string;
  petStageYoung: string;
  petStageAdult: string;
  petStageThriving: string;
  petLevelLabel: string;
  petStatHunger: string;
  petStatHappiness: string;
  petStatClean: string;
  petStatEnergy: string;
  petActionFeed: string;
  petActionPlay: string;
  petActionClean: string;
  petActionSleep: string;
  petActionTreat: string;
  petCareBoardTitle: string;
  petCareBoardSub: string;
  petLeaderNone: string;
  petLeaderTie: string;
  petLeadsSuffix: string;
  petTotalPts: string;
  petActionsCount: string;
  petTodayCount: string;
  petBothCaredToday: string;
  petRecentLog: string;
  petLogEmpty: string;
  petOpenBtn: string;
  petDashTitle: string;
  petRenameBtn: string;
  petSaveNameBtn: string;
  petSwitchDemoActor: string;
  petActedSuffix: Record<'feed' | 'play' | 'clean' | 'sleep' | 'treat', string>;
  petJustNow: string;
  petMinutesAgo: string;
  petHoursAgo: string;
  petDaysAgo: string;

  // Room modal
  roomSettingsTitle: string;
  roomModalSubLocal: string;
  roomModalSubCloud: string;
  joinDifferentRoom: string;
  partnerAName: string;
  partnerBName: string;
  partnerOnlySelfHint: string;
  partnerLocksTheirName: string;
  anniversaryDate: string;
  saveRoomDetails: string;
  signOut: string;
  saved: string;
  errEnterYourName: string;
  errPickValidDate: string;
  setupStepBasics: string;
  setupStepFavorites: string;
  setupFavTitle: string;
  setupFavSubtitle: string;
  setupNextBtn: string;
  setupBackBtn: string;
  setupSkipFavBtn: string;
  prefOnlySelfHint: string;
  resetRoomTitle: string;
  resetRoomHint: string;
  resetRoomBtn: string;
  resetRoomConfirm: string;
  resetRoomDone: string;
  birthdaysTitle: string;
  editDates: string;
  birthdayMissingHint: string;
}

const en: TranslationDict = {
  navOverview: 'Dashboard',
  navGames: 'Games',
  navPlanner: 'Planner',
  navMemories: 'Memories',
  navPhotobox: 'Photobox',
  navPlannerShort: 'Planner',
  signIn: 'Sign in',
  roomLabel: 'Room',
  demoModeBadge: 'Live demo',
  exitDemo: 'Exit demo',
  language: 'Language',

  loginTagline: 'A calm, private space for two.',
  continueGoogle: 'Continue with Google',
  orJoinPartner: 'Or enter a partner room code',
  roomCodeLabel: 'Room code',
  roomCodePlaceholder: 'KND-XXXXXX',
  roomCodeHelp: 'Paste the code shared from your partner’s Room settings.',
  joinRoom: 'Join room',
  tryLiveDemo: 'Try live demo',
  invalidRoomCode: 'Enter a valid room code (at least 6 letters or numbers).',
  signInToJoinHint: 'Sign in with Google first — we’ll join this room automatically.',

  setupCreatorTitle: 'Set up your space',
  setupCreatorSubtitle: 'Start with a clean slate. Only enter your details and your shared milestone date.',
  setupPartnerTitle: 'Welcome to the room',
  setupPartnerSubtitle: 'Your shared date is already set. Just add your own name and birthday.',
  yourName: 'Your name',
  yourBirthday: 'Your birthday',
  relationshipTypeLabel: 'Milestone type',
  relDating: 'Dating start',
  relAnniversary: 'Anniversary',
  relWedding: 'Wedding date',
  relCustom: 'Special date',
  startDateLabel: 'Starting date',
  sharedDatesLockedNote: 'Already configured by your partner',
  finishSetup: 'Save and continue',
  setupErrorName: 'Please enter your name.',
  setupErrorDate: 'Please pick a valid date.',
  waitingForPartner: 'Waiting for partner',
  partnerBirthday: 'Partner birthday',

  togetherSince: 'Together since',
  daysTogether: 'Days together',
  nextAnniversary: 'Next anniversary',
  nextWedding: 'Next wedding anniv.',
  nextDating: 'Next dating anniv.',
  todayWord: 'Today',
  passedWord: 'Passed',
  sharedGoals: 'Shared goals',
  bestStreak: 'Best streak',
  dailyCheckIn: 'Daily check-in',
  quickMoodSubtitle: 'Share how you feel and leave a short note.',
  thinkingOfYou: 'Thinking of you',
  nudgeSent: 'Nudge sent',
  nudgeMessage: 'sent a quick thinking-of-you nudge.',
  currentMood: 'Mood',
  moods: {
    Happy: 'Happy',
    Grateful: 'Grateful',
    Cozy: 'Cozy',
    Excited: 'Excited',
    Tired: 'Tired',
    'Missing You': 'Missing you',
  },
  pinnedLoveNote: 'Pinned love note',
  loveNotePlaceholder: 'Write a short note for your partner…',
  pinNote: 'Save note',
  notePinned: 'Saved for both of you',
  signedBy: 'From',
  yourRoomCode: 'Partner room code',
  copyCode: 'Copy',
  copied: 'Copied',
  nextDate: 'Next date',
  upcomingMilestone: 'Next countdown',
  memoryWall: 'Memories',
  keepsakes: 'saved',
  openDatePlanner: 'Open planner',
  manageCountdowns: 'View countdowns',
  browseMemories: 'Open wall',
  openPhotobox: 'Photobox',
  playGames: 'Play games',
  knowMe: 'Know me favorites',
  showFavorites: 'Show favorites sheet',
  hideFavorites: 'Hide favorites sheet',
  editFavorites: 'Edit',
  cancel: 'Cancel',
  saveFavorites: 'Save',
  prefCoffee: 'Coffee',
  prefMeal: 'Meal',
  prefScent: 'Scent',
  prefAllergies: 'Allergies',
  prefSizes: 'Sizes',
  prefWishlist: 'Wishlist',
  emptyNone: '—',
  emptyAddFirstDate: 'No dates planned yet',
  emptyAddFirstMemory: 'No photos yet',
  emptyAddFirstMilestone: 'No countdowns yet',
  notSetYet: 'Not set',

  gamesTitle: 'Couple games',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  scoreboard: 'Scoreboard',
  heartsLabel: 'Hearts',
  starsLabel: 'Stars',
  gameWyr: 'This or That',
  gameWyrSub: 'Pick secretly, then reveal your match.',
  gameMemory: 'Memory Match',
  gameMemorySub: 'Flip twelve keepsake tiles in pairs.',
  gameTtt: 'Hearts & Stars',
  gameTttSub: 'Pass-and-play or challenge the bot.',
  gameQuestions: 'Questions',
  gameQuestionsSub: 'Conversation cards for slow evenings.',
  gameMonopoly: 'Monopoly',
  gameMonopolySub: 'Own 5 date spots, bankrupt your rival, or lead after 16 turns.',
  gameSnakes: 'Snakes & Ladders',
  gameSnakesSub: 'Race to tile 64 — climb ladders, watch out for snakes.',
  gameUno: 'UNO',
  gameUnoSub: 'Match color or number, use action cards, and empty your hand first.',
  rollDice: 'Roll dice',
  buyProperty: 'Buy',
  skipBuy: 'Pass',
  endTurn: 'End turn',
  newGame: 'New game',
  restart: 'Restart',
  playAgain: 'Play again',
  turnLabel: 'Turn',
  winsLabel: 'wins',
  twoPlayers: 'Two players',
  vsBot: 'vs Bot',
  botName: 'Bot',
  movesLabel: 'Moves',
  tieGame: "It's a tie!",
  friendlyDraw: 'Friendly draw',

  wyrWhichOne: 'Which one would you pick together?',
  wyrOption: 'Option',
  wyrSecretTurn: 'turn (secret)',
  wyrPassTurn: 'turn (pass device)',
  wyrExactMatch: 'Exact match',
  wyrDifferent: 'Different picks',
  wyrBoth: 'Both',
  wyrPickedBy: 'Picked by',
  wyrTapLock: 'Tap to lock pick',
  wyrHiddenHint: 'Choices stay hidden until both partners tap.',
  wyrMatchMsg: 'You are on the exact same wavelength.',
  wyrDebateMsg: 'Fun debate starter for tonight.',
  wyrNextPrompt: 'Next prompt',
  wyrPromptOf: 'Prompt',
  qAll: 'All',
  qRomantic: 'Romantic',
  qFun: 'Fun',
  qDeep: 'Deep',
  qFuture: 'Future',
  qCardOf: 'Card',
  qFollowUp: 'Follow-up prompt',
  qTapFollowUp: 'Tap card for a follow-up',
  qFollowUpBody: 'Take turns answering for 60 seconds each — no interruptions, then name one thing you appreciated.',
  qShuffle: 'Shuffle',
  qNextCard: 'Next card',
  memoryLabels: {
    coffee: 'Morning Coffee',
    compass: 'Road Trip',
    camera: 'Film Roll',
    music: 'Slow Dance',
    moon: 'Night Walk',
    utensils: 'Pasta Night',
  },

  roundLabel: 'Turn',
  propsLabel: 'Spots',
  netWorthLabel: 'Worth',
  monopolyStartMsg: 'Roll the dice. First to 5 spots or highest worth at turn 16 wins.',
  monopolySpace: {
    start: 'Start',
    bakery: 'Bakery',
    loveNote: 'Love Note',
    cafe: 'Cafe',
    break: 'Break',
    bookshop: 'Bookshop',
    pottery: 'Pottery',
    tax: 'Dinner Bill',
    movie: 'Movie',
    market: 'Market',
    jazz: 'Jazz Bar',
    coffee: 'Coffee',
    beach: 'Beach',
    kyoto: 'Kyoto',
  },
  monopolyCard: {
    jacket: 'Found $100 in your jacket!',
    bouquet: 'Surprise bouquet (-$80).',
    trivia: 'Won trivia night (+$90).',
    gelato: 'Late-night gelato (-$60).',
    cashback: 'Date cashback (+$70).',
  },
  monopolyRolled: 'rolled',
  monopolyBuyOffer: 'Available to buy for',
  monopolyCantAfford: 'Not enough cash',
  monopolyPaidRent: 'paid rent to',
  monopolyOwnSpot: 'Your own spot!',
  monopolyPaidTax: 'paid bill',
  monopolyBought: 'bought',
  monopolyPassed: 'passed on',
  monopolyWinBankrupt: 'went bankrupt — winner:',
  monopolyWinMajority: 'claimed 5 spots and wins!',
  monopolyWinNetWorth: 'Turn 16 done! Top net worth wins:',
  snakesStartMsg: 'First to tile 64 wins.',
  snakesRolled: 'rolled',
  snakesLadder: 'climbed ladder',
  snakesSnake: 'slid down snake',
  snakesWin: 'reached 64 and wins!',
  unoDrawCard: 'Draw card',
  unoPassTurn: 'Pass',
  unoChooseColor: 'Choose a color',
  unoCardsLeft: 'cards',
  unoPassDevice: 'Pass device to',
  unoRevealHand: 'Show my hand',
  unoShout: 'UNO!',
  unoStartMsg: 'Match the color or number to play.',
  unoPlayed: 'played',
  unoSkipped: 'played action — goes again!',
  unoDrew2: 'played +2! Opponent draws 2.',
  unoDrew4: 'played Wild +4! Opponent draws 4.',
  unoDrew: 'drew a card.',
  unoPassed: 'passed.',
  unoWins: 'emptied their hand and wins!',
  unoColorRed: 'Red',
  unoColorYellow: 'Yellow',
  unoColorGreen: 'Green',
  unoColorBlue: 'Blue',

  plannerTitle: 'Dates, goals & rituals',
  plannerSubtitle: 'Plan nights out, track shared milestones, and keep daily streaks going together.',
  tabDates: 'Dates',
  tabGoals: 'Goals',
  tabActivities: 'Activities',
  tabMilestones: 'Countdowns',
  filterAllVibes: 'All vibes',
  filterAnyBudget: 'Any budget',
  vibeCozy: 'Cozy',
  vibeOutdoors: 'Outdoors',
  vibeFoodie: 'Foodie',
  vibeCreative: 'Creative',
  vibeAdventure: 'Adventure',
  budgetFree: 'Free',
  statusIdea: 'Idea',
  statusPlanned: 'Planned',
  statusCompleted: 'Completed',
  pickDateForUs: 'Pick a date for us',
  tonightsPick: "Tonight's pick",
  scheduleToday: 'Schedule today',
  noDatesYet: 'No date ideas match yet. Add one on the right.',
  addDateHeading: 'Add a date idea',
  fieldTitle: 'Title',
  dateTitlePh: 'e.g. Rooftop jazz & desserts',
  fieldVibe: 'Vibe',
  fieldBudget: 'Budget',
  fieldLocationOpt: 'Location (optional)',
  dateLocPh: 'Neighborhood or venue',
  fieldPlannedDateOpt: 'Planned date (optional)',
  saveDateBtn: 'Save date idea',
  errDateTitle: 'Please enter a date idea title.',
  allFilter: 'All',
  catTravel: 'Travel',
  catHome: 'Home',
  catFinance: 'Finance',
  catWellness: 'Wellness',
  catFun: 'Fun',
  overallLabel: 'Overall',
  noGoalsYet: 'No goals in this category yet.',
  targetLabel: 'Target',
  addGoalHeading: 'Add a shared goal',
  goalTitlePh: 'e.g. Build our balcony herb garden',
  fieldCategory: 'Category',
  fieldOwner: 'Owner',
  ownerBoth: 'Both',
  fieldTargetDateOpt: 'Target date (optional)',
  addGoalBtn: 'Add goal',
  errGoalTitle: 'Please enter a goal title.',
  noActivitiesYet: 'No shared habits yet.',
  cadenceDaily: 'Daily',
  cadenceWeekly: 'Weekly',
  addRitualHeading: 'Add a ritual',
  actNameLabel: 'Activity name',
  actNamePh: 'e.g. Morning stretch for 10 min',
  fieldCadence: 'Cadence',
  addActBtn: 'Add activity',
  errActTitle: 'Please enter an activity name.',
  noMilestonesYet: 'No countdowns yet. Add your first milestone.',
  catAnniversary: 'Anniversary',
  catTrip: 'Trip',
  catBirthday: 'Birthday',
  catMilestone: 'Milestone',
  repeatsYearly: 'Repeats yearly',
  addCountdownHeading: 'Add a countdown',
  msTitlePh: 'e.g. Summer coast road trip',
  fieldDate: 'Date',
  repeatYearlyCheck: 'Repeat every year',
  fieldNoteOpt: 'Note (optional)',
  msNotePh: 'Short memory or plan note',
  saveCountdownBtn: 'Save countdown',
  errMsTitle: 'Please enter a milestone title.',
  errMsDate: 'Please choose a valid date.',

  memoriesTitle: 'Photo memory wall',
  memoriesSubtitle: 'A quiet gallery of moments, trips, and saved photobox strips.',
  addMemory: 'Add memory',
  filterFavorites: 'Favorites',
  tagDate: 'Dates',
  tagTravel: 'Travel',
  tagEveryday: 'Everyday',
  tagPhotobox: 'Photobox',
  tagMilestone: 'Milestones',
  noMemoriesYet: 'No memories here yet',
  noMemoriesSub: 'Switch filters or upload your first photo.',
  favorite: 'Favorite',
  favorited: 'Favorited',
  saveAsFavorite: 'Save as favorite',
  addMemoryHeading: 'Add to memory wall',
  uploadPhotoLabel: 'Upload photo (auto-compressed)',
  orPickSample: 'Or pick sample:',
  memTitlePh: 'e.g. Sunday bookstore stroll',
  fieldTag: 'Tag',
  fieldLocation: 'Location',
  memLocPh: 'Where was this taken?',
  fieldCaption: 'Caption',
  memCaptionPh: 'Write a short note behind this moment…',
  saveMemoryBtn: 'Save memory',
  errMemTitle: 'Please add a memory title.',
  errMemImage: 'Please upload a photo or pick a sample frame.',
  errMemTooBig: 'Please choose a smaller image.',
  errMemInvalid: 'Could not load that image file.',

  photoboxTitle: 'Digital photobox',
  photoboxReadyMsg: 'Studio reel ready. Enable webcam or shoot with sample film.',
  photoboxNoCamMsg: 'Camera API unavailable — Studio Reel mode is ready.',
  photoboxCamLiveMsg: 'Live camera connected. Strike a pose and shoot 4 frames.',
  photoboxCamSkipMsg: 'Camera permission skipped — Studio Reel mode is ready.',
  photoboxCamPausedMsg: 'Camera paused. Re-enable anytime or use Studio Reel.',
  enableWebcam: 'Enable webcam',
  pauseCamera: 'Pause camera',
  liveWebcamBadge: 'Live webcam',
  studioReelBadge: 'Studio reel preview',
  frameLabel: 'Frame',
  shoot4Frames: 'Shoot 4-frame sequence',
  instantStrip: 'Instant strip',
  snap1: 'Snap 1',
  clearBtn: 'Clear',
  layoutLabel: 'Layout',
  layoutStrip: '4-Frame Strip',
  layoutGrid: '2×2 Grid',
  stripCaptionLabel: 'Strip caption',
  filmFilterLabel: 'Film filter',
  paperFrameLabel: 'Paper frame',
  saveToWall: 'Save to memory wall',
  downloadJpg: 'Download JPG',
  savedToWallToast: 'Strip saved to your photo memory wall.',
  filterOriginal: 'Original',
  filterWarm: 'Warm Film',
  filterBw: 'B&W Classic',
  filterRose: 'Soft Rose',
  filterVintage: 'Vintage',
  frameWhite: 'Classic White',
  frameObsidian: 'Obsidian',
  frameBlush: 'Blush Linen',
  frameSage: 'Sage',
  photoboxModeLabel: 'Mode',
  modeSolo: 'Solo',
  modeDuo: 'Duo',
  countdownLabel: 'Countdown',
  cancelTimer: 'Stop',
  duoSubtitle: 'Pair two devices with a unique code to shoot together side-by-side.',
  duoHostHeading: 'Host a Duo session',
  duoHostDesc: 'Create a unique code and share it with your partner to connect.',
  duoHostBtn: 'Host & generate code',
  duoJoinHeading: 'Join with host code',
  duoJoinDesc: 'Enter the unique code shown on your partner’s screen.',
  duoCodePlaceholder: 'DUO-XXXXXX',
  duoJoinBtn: 'Join Duo',
  duoSessionCode: 'Session code',
  duoWaitingPartner: 'Waiting for your partner to join…',
  duoPartnerConnected: 'Partner connected',
  duoHostRole: 'Host',
  duoGuestRole: 'Guest',
  duoLeaveBtn: 'Leave Duo',
  duoEndBtn: 'End session',
  duoStart4Shot: 'Shoot Duo 4-frame',
  duoSnap1Shot: 'Snap Duo 1',
  duoErrInvalid: 'Enter a valid Duo code (like DUO-8K4M2P).',
  duoErrNotFound: 'Duo session not found. Check the code and try again.',
  duoErrFull: 'This Duo session already has two people connected.',
  duoDemoHint: 'In Live demo, Duo syncs across open tabs on this device. Sign in with Google to pair separate phones or laptops.',
  duoWaitingFrame: 'Waiting…',
  duoHostControlledNote: 'Host picks filter, frame, layout, and timer. Both can trigger shots.',
  duoSyncedNotice: 'Live sync active — countdown and shutter fire together on both devices.',
  duoSessionEnded: 'The host ended this Duo session.',
  stripSubtextLabel: 'Bottom line (date / note)',
  stripCaptionPh: 'Names or custom title…',
  stripSubtextPh: 'Date, place, or short note…',
  presetDate: 'Date',
  presetDayWord: 'Day',
  presetHide: 'Hide',
  tapToEditText: 'Tap to edit',
  doneEditing: 'Done',

  navPet: 'Pet',
  onlineMode: 'Online (2 devices)',
  passAndPlayMode: 'Same device',
  onlineHostTitle: 'Host a match',
  onlineHostDesc: 'Create a unique game code and share it with your partner far away.',
  onlineCreateBtn: 'Create code & host',
  onlineJoinTitle: 'Join with code',
  onlineJoinDesc: 'Enter the PLAY code your partner shared to join live.',
  onlineJoinBtn: 'Join match',
  onlineCodePlaceholder: 'PLAY-XXXXXX',
  onlineWaitingPartner: 'Waiting for your partner to join…',
  onlineConnected: 'Connected live',
  onlineYourTurn: 'Your turn',
  onlineWaitingMove: 'Waiting for partner’s move…',
  onlineOpponentCards: 'cards',
  onlineLeaveBtn: 'Leave match',
  onlineSessionEnded: 'The host ended this match.',
  onlineWrongGame: 'That code belongs to a different game.',
  onlineDemoHint: 'Demo mode syncs live between two browser tabs using the same code.',
  onlineBothReady: 'Both players connected',
  onlineRematch: 'Play rematch',

  petTitle: 'Our shared pet',
  petSubtitle: 'Take turns caring for your companion every day and see who spoils them most.',
  petAdoptTitle: 'Adopt your companion',
  petAdoptSubtitle: 'Choose a pet to raise together from afar. Both partners can feed, play, bathe, and tuck it in.',
  petNameLabel: 'Pet name',
  petNamePlaceholder: 'e.g. Mochi',
  petSpeciesLabel: 'Choose a companion',
  petAdoptBtn: 'Adopt together',
  petSpeciesCat: 'Mochi Cat',
  petSpeciesBunny: 'Cotton Bunny',
  petSpeciesShiba: 'Sunny Shiba',
  petSpeciesFrog: 'Leaf Frog',
  petMoodLabel: 'Mood',
  petMoodEcstatic: 'Ecstatic',
  petMoodHappy: 'Happy',
  petMoodOkay: 'Content',
  petMoodHungry: 'Hungry',
  petMoodSleepy: 'Sleepy',
  petMoodSad: 'Needs love',
  petStageBaby: 'Baby',
  petStageYoung: 'Young',
  petStageAdult: 'Grown',
  petStageThriving: 'Royal',
  petLevelLabel: 'Level',
  petStatHunger: 'Fullness',
  petStatHappiness: 'Joy',
  petStatClean: 'Clean',
  petStatEnergy: 'Energy',
  petActionFeed: 'Feed',
  petActionPlay: 'Play',
  petActionClean: 'Bathe',
  petActionSleep: 'Nap',
  petActionTreat: 'Treat',
  petCareBoardTitle: 'Who cares best?',
  petCareBoardSub: 'Every action adds care points so you can playfully track who treats your pet best.',
  petLeaderNone: 'No care actions yet today',
  petLeaderTie: 'Perfectly tied',
  petLeadsSuffix: 'is leading',
  petTotalPts: 'care pts',
  petActionsCount: 'actions',
  petTodayCount: 'today',
  petBothCaredToday: 'You both cared today!',
  petRecentLog: 'Recent care',
  petLogEmpty: 'Feed or play with your pet to start your care log.',
  petOpenBtn: 'Visit pet',
  petDashTitle: 'Shared pet',
  petRenameBtn: 'Rename',
  petSaveNameBtn: 'Save',
  petSwitchDemoActor: 'Care as (demo)',
  petActedSuffix: {
    feed: 'fed',
    play: 'played with',
    clean: 'bathed',
    sleep: 'tucked in',
    treat: 'gave a treat to',
  },
  petJustNow: 'just now',
  petMinutesAgo: 'm ago',
  petHoursAgo: 'h ago',
  petDaysAgo: 'd ago',

  roomSettingsTitle: 'Room & settings',
  roomModalSubLocal: 'Running in live demo mode. Sign in to sync across devices.',
  roomModalSubCloud: 'Synced to Cloud Firestore as',
  joinDifferentRoom: 'Join another room by code',
  partnerAName: 'Partner A name',
  partnerBName: 'Partner B name',
  partnerOnlySelfHint: 'You can only edit your own name.',
  partnerLocksTheirName: 'Your partner edits their own name.',
  anniversaryDate: 'Shared milestone date',
  saveRoomDetails: 'Save details',
  signOut: 'Sign out',
  saved: 'Saved',
  errEnterYourName: 'Please enter your name.',
  errPickValidDate: 'Please pick a valid date.',
  setupStepBasics: 'Basics',
  setupStepFavorites: 'Your favorites',
  setupFavTitle: 'Know me favorites',
  setupFavSubtitle: 'Optional — share a few little details so your partner always remembers.',
  setupNextBtn: 'Next: Favorites',
  setupBackBtn: 'Back',
  setupSkipFavBtn: 'Skip & finish',
  prefOnlySelfHint: 'Your partner fills in their own favorites.',
  resetRoomTitle: 'Reset room',
  resetRoomHint: 'Clear all dates, goals, habits, milestones, memories, notes, and game scores back to a clean slate.',
  resetRoomBtn: 'Clear room data',
  resetRoomConfirm: 'Confirm clear all',
  resetRoomDone: 'Room cleared.',
  birthdaysTitle: 'Birthdays',
  editDates: 'Edit dates',
  birthdayMissingHint: 'Set in Room settings',
};

const id: TranslationDict = {
  navOverview: 'Beranda',
  navGames: 'Permainan',
  navPlanner: 'Rencana',
  navMemories: 'Kenangan',
  navPhotobox: 'Photobox',
  navPlannerShort: 'Rencana',
  signIn: 'Masuk',
  roomLabel: 'Ruang',
  demoModeBadge: 'Demo langsung',
  exitDemo: 'Keluar demo',
  language: 'Bahasa',

  loginTagline: 'Ruang pribadi yang hangat untuk berdua.',
  continueGoogle: 'Masuk dengan Google',
  orJoinPartner: 'Atau masukkan kode ruang pasangan',
  roomCodeLabel: 'Kode ruang',
  roomCodePlaceholder: 'KND-XXXXXX',
  roomCodeHelp: 'Masukkan kode yang dibagikan dari pengaturan Ruang pasanganmu.',
  joinRoom: 'Gabung',
  tryLiveDemo: 'Coba demo langsung',
  invalidRoomCode: 'Masukkan kode ruang yang valid (minimal 6 huruf atau angka).',
  signInToJoinHint: 'Silakan masuk dengan Google dulu — kami akan otomatis menggabungkan ke ruang ini.',

  setupCreatorTitle: 'Atur ruang kalian',
  setupCreatorSubtitle: 'Mulai dari lembar kosong. Cukup isi data dirimu dan tanggal spesial bersama.',
  setupPartnerTitle: 'Selamat datang di ruang',
  setupPartnerSubtitle: 'Tanggal bersama sudah diatur pasanganmu. Kamu cukup mengisi nama dan tanggal lahirmu.',
  yourName: 'Namamu',
  yourBirthday: 'Tanggal lahirmu',
  relationshipTypeLabel: 'Jenis momen',
  relDating: 'Mulai pacaran',
  relAnniversary: 'Hari jadi',
  relWedding: 'Tanggal pernikahan',
  relCustom: 'Tanggal spesial',
  startDateLabel: 'Tanggal mulai',
  sharedDatesLockedNote: 'Sudah diatur oleh pasanganmu',
  finishSetup: 'Simpan dan lanjutkan',
  setupErrorName: 'Silakan masukkan namamu.',
  setupErrorDate: 'Silakan pilih tanggal yang valid.',
  waitingForPartner: 'Menunggu pasangan',
  partnerBirthday: 'Ulang tahun pasangan',

  togetherSince: 'Bersama sejak',
  daysTogether: 'Hari bersama',
  nextAnniversary: 'Hari jadi berikutnya',
  nextWedding: 'Anniv. pernikahan',
  nextDating: 'Anniv. pacaran',
  todayWord: 'Hari ini',
  passedWord: 'Lewat',
  sharedGoals: 'Target bersama',
  bestStreak: 'Rekor beruntun',
  dailyCheckIn: 'Sapaan harian',
  quickMoodSubtitle: 'Bagikan suasana hati dan catatan singkat hari ini.',
  thinkingOfYou: 'Kangen kamu',
  nudgeSent: 'Sapaan terkirim',
  nudgeMessage: 'mengirim sapaan singkat untukmu.',
  currentMood: 'Suasana hati',
  moods: {
    Happy: 'Senang',
    Grateful: 'Bersyukur',
    Cozy: 'Nyaman',
    Excited: 'Bersemangat',
    Tired: 'Lelah',
    'Missing You': 'Rindu kamu',
  },
  pinnedLoveNote: 'Catatan cinta tersemat',
  loveNotePlaceholder: 'Tulis catatan singkat untuk pasanganmu…',
  pinNote: 'Simpan catatan',
  notePinned: 'Tersimpan untuk berdua',
  signedBy: 'Dari',
  yourRoomCode: 'Kode ruang pasangan',
  copyCode: 'Salin',
  copied: 'Disalin',
  nextDate: 'Kencan berikutnya',
  upcomingMilestone: 'Hitung mundur terdekat',
  memoryWall: 'Kenangan',
  keepsakes: 'tersimpan',
  openDatePlanner: 'Buka rencana',
  manageCountdowns: 'Lihat hitung mundur',
  browseMemories: 'Buka galeri',
  openPhotobox: 'Photobox',
  playGames: 'Main bersama',
  knowMe: 'Favorit pasangan',
  showFavorites: 'Tampilkan daftar favorit',
  hideFavorites: 'Sembunyikan daftar favorit',
  editFavorites: 'Ubah',
  cancel: 'Batal',
  saveFavorites: 'Simpan',
  prefCoffee: 'Kopi',
  prefMeal: 'Makanan',
  prefScent: 'Aroma',
  prefAllergies: 'Alergi',
  prefSizes: 'Ukuran',
  prefWishlist: 'Daftar ingin',
  emptyNone: '—',
  emptyAddFirstDate: 'Belum ada rencana kencan',
  emptyAddFirstMemory: 'Belum ada foto',
  emptyAddFirstMilestone: 'Belum ada hitung mundur',
  notSetYet: 'Belum diatur',

  gamesTitle: 'Permainan pasangan',
  soundOn: 'Suara aktif',
  soundOff: 'Suara mati',
  scoreboard: 'Papan skor',
  heartsLabel: 'Hati',
  starsLabel: 'Bintang',
  gameWyr: 'Pilih Mana',
  gameWyrSub: 'Pilih diam-diam, lalu lihat apakah kalian cocok.',
  gameMemory: 'Cocokkan Kartu',
  gameMemorySub: 'Buka dua belas kartu kenangan secara berpasangan.',
  gameTtt: 'Hati & Bintang',
  gameTttSub: 'Main bergantian atau tantang bot.',
  gameQuestions: 'Kartu Pertanyaan',
  gameQuestionsSub: 'Kartu obrolan seru untuk malam santai.',
  gameMonopoly: 'Monopoli',
  gameMonopolySub: 'Kuasai 5 tempat, buat lawan bangkrut, atau unggul di giliran ke-16.',
  gameSnakes: 'Ular Tangga',
  gameSnakesSub: 'Lomba ke petak 64 — naik tangga, hindari ular.',
  gameUno: 'UNO',
  gameUnoSub: 'Cocokkan warna atau angka, pakai kartu aksi, dan habiskan kartumu lebih dulu.',
  rollDice: 'Lempar dadu',
  buyProperty: 'Beli',
  skipBuy: 'Lewati',
  endTurn: 'Akhiri giliran',
  newGame: 'Mulai ulang',
  restart: 'Ulangi',
  playAgain: 'Main lagi',
  turnLabel: 'Giliran',
  winsLabel: 'menang',
  twoPlayers: 'Dua pemain',
  vsBot: 'vs Bot',
  botName: 'Bot',
  movesLabel: 'Langkah',
  tieGame: 'Seri!',
  friendlyDraw: 'Hasil seri',

  wyrWhichOne: 'Mana yang akan kalian pilih bersama?',
  wyrOption: 'Pilihan',
  wyrSecretTurn: '— giliran (rahasia)',
  wyrPassTurn: '— giliran (oper perangkat)',
  wyrExactMatch: 'Sama persis!',
  wyrDifferent: 'Pilihan berbeda',
  wyrBoth: 'Keduanya',
  wyrPickedBy: 'Dipilih oleh',
  wyrTapLock: 'Ketuk untuk mengunci',
  wyrHiddenHint: 'Pilihan tetap tersembunyi sampai keduanya memilih.',
  wyrMatchMsg: 'Kalian sehati sekali!',
  wyrDebateMsg: 'Bahan obrolan seru malam ini.',
  wyrNextPrompt: 'Pertanyaan berikutnya',
  wyrPromptOf: 'Pertanyaan',
  qAll: 'Semua',
  qRomantic: 'Romantis',
  qFun: 'Seru',
  qDeep: 'Mendalam',
  qFuture: 'Masa depan',
  qCardOf: 'Kartu',
  qFollowUp: 'Pertanyaan lanjutan',
  qTapFollowUp: 'Ketuk kartu untuk lanjutan',
  qFollowUpBody: 'Bergantian menjawab masing-masing 60 detik tanpa menyela, lalu sebutkan satu hal yang kalian hargai.',
  qShuffle: 'Acak',
  qNextCard: 'Kartu berikutnya',
  memoryLabels: {
    coffee: 'Kopi Pagi',
    compass: 'Jalan-jalan',
    camera: 'Roll Film',
    music: 'Dansa Pelan',
    moon: 'Jalan Malam',
    utensils: 'Malam Pasta',
  },

  roundLabel: 'Giliran',
  propsLabel: 'Tempat',
  netWorthLabel: 'Total',
  monopolyStartMsg: 'Lempar dadu. Menang dengan 5 tempat atau nilai tertinggi di giliran ke-16.',
  monopolySpace: {
    start: 'Mulai',
    bakery: 'Toko Roti',
    loveNote: 'Catatan',
    cafe: 'Kafe',
    break: 'Istirahat',
    bookshop: 'Toko Buku',
    pottery: 'Tembikar',
    tax: 'Tagihan',
    movie: 'Bioskop',
    market: 'Pasar Malam',
    jazz: 'Bar Jazz',
    coffee: 'Kedai Kopi',
    beach: 'Pantai',
    kyoto: 'Kyoto',
  },
  monopolyCard: {
    jacket: 'Menemukan $100 di jaket!',
    bouquet: 'Kejutan buket bunga (-$80).',
    trivia: 'Menang kuis malam (+$90).',
    gelato: 'Jajan gelato malam (-$60).',
    cashback: 'Cashback kencan (+$70).',
  },
  monopolyRolled: 'melempar',
  monopolyBuyOffer: 'Bisa dibeli seharga',
  monopolyCantAfford: 'Uang tidak cukup',
  monopolyPaidRent: 'bayar sewa ke',
  monopolyOwnSpot: 'Tempat milikmu!',
  monopolyPaidTax: 'bayar tagihan',
  monopolyBought: 'membeli',
  monopolyPassed: 'melewati',
  monopolyWinBankrupt: 'kehabisan uang — pemenang:',
  monopolyWinMajority: 'menguasai 5 tempat dan menang!',
  monopolyWinNetWorth: 'Giliran ke-16 selesai! Pemenang nilai tertinggi:',
  snakesStartMsg: 'Siapa cepat sampai petak 64 menang.',
  snakesRolled: 'melempar',
  snakesLadder: 'naik tangga',
  snakesSnake: 'turun ular',
  snakesWin: 'mencapai 64 dan menang!',
  unoDrawCard: 'Ambil kartu',
  unoPassTurn: 'Lewati',
  unoChooseColor: 'Pilih warna',
  unoCardsLeft: 'kartu',
  unoPassDevice: 'Serahkan perangkat ke',
  unoRevealHand: 'Lihat kartuku',
  unoShout: 'UNO!',
  unoStartMsg: 'Cocokkan warna atau angka untuk bermain.',
  unoPlayed: 'memainkan',
  unoSkipped: 'pakai kartu aksi — main lagi!',
  unoDrew2: 'memainkan +2! Lawan ambil 2.',
  unoDrew4: 'memainkan Wild +4! Lawan ambil 4.',
  unoDrew: 'mengambil satu kartu.',
  unoPassed: 'melewati giliran.',
  unoWins: 'menghabiskan kartu dan menang!',
  unoColorRed: 'Merah',
  unoColorYellow: 'Kuning',
  unoColorGreen: 'Hijau',
  unoColorBlue: 'Biru',

  plannerTitle: 'Kencan, target & rutinitas',
  plannerSubtitle: 'Simpan ide kencan, target bersama, kebiasaan, dan hitung mundur di satu tempat.',
  tabDates: 'Kencan',
  tabGoals: 'Target',
  tabActivities: 'Aktivitas',
  tabMilestones: 'Hitung Mundur',
  filterAllVibes: 'Semua suasana',
  filterAnyBudget: 'Semua budget',
  vibeCozy: 'Nyaman',
  vibeOutdoors: 'Luar ruang',
  vibeFoodie: 'Kuliner',
  vibeCreative: 'Kreatif',
  vibeAdventure: 'Petualangan',
  budgetFree: 'Gratis',
  statusIdea: 'Ide',
  statusPlanned: 'Terjadwal',
  statusCompleted: 'Selesai',
  pickDateForUs: 'Pilihkan kencan',
  tonightsPick: 'Pilihan malam ini',
  scheduleToday: 'Jadwalkan hari ini',
  noDatesYet: 'Belum ada ide kencan yang cocok. Tambahkan di sebelah kanan.',
  addDateHeading: 'Tambah ide kencan',
  fieldTitle: 'Judul',
  dateTitlePh: 'mis. Makan malam di atap kota',
  fieldVibe: 'Suasana',
  fieldBudget: 'Budget',
  fieldLocationOpt: 'Lokasi (opsional)',
  dateLocPh: 'Tempat atau area',
  fieldPlannedDateOpt: 'Tanggal rencana (opsional)',
  saveDateBtn: 'Simpan ide kencan',
  errDateTitle: 'Silakan masukkan judul ide kencan.',
  allFilter: 'Semua',
  catTravel: 'Liburan',
  catHome: 'Rumah',
  catFinance: 'Keuangan',
  catWellness: 'Kesehatan',
  catFun: 'Seru',
  overallLabel: 'Total',
  noGoalsYet: 'Belum ada target di kategori ini.',
  targetLabel: 'Target',
  addGoalHeading: 'Tambah target bersama',
  goalTitlePh: 'mis. Tabungan liburan tahun depan',
  fieldCategory: 'Kategori',
  fieldOwner: 'Penanggung jawab',
  ownerBoth: 'Berdua',
  fieldTargetDateOpt: 'Target tanggal (opsional)',
  addGoalBtn: 'Tambah target',
  errGoalTitle: 'Silakan masukkan judul target.',
  noActivitiesYet: 'Belum ada kebiasaan bersama.',
  cadenceDaily: 'Harian',
  cadenceWeekly: 'Mingguan',
  addRitualHeading: 'Tambah rutinitas',
  actNameLabel: 'Nama aktivitas',
  actNamePh: 'mis. Jalan sore 20 menit',
  fieldCadence: 'Frekuensi',
  addActBtn: 'Tambah aktivitas',
  errActTitle: 'Silakan masukkan nama aktivitas.',
  noMilestonesYet: 'Belum ada hitung mundur. Tambahkan momen pertamamu.',
  catAnniversary: 'Hari jadi',
  catTrip: 'Liburan',
  catBirthday: 'Ulang tahun',
  catMilestone: 'Momen penting',
  repeatsYearly: 'Berulang tiap tahun',
  addCountdownHeading: 'Tambah hitung mundur',
  msTitlePh: 'mis. Liburan pantai musim panas',
  fieldDate: 'Tanggal',
  repeatYearlyCheck: 'Ulangi setiap tahun',
  fieldNoteOpt: 'Catatan (opsional)',
  msNotePh: 'Catatan singkat',
  saveCountdownBtn: 'Simpan hitung mundur',
  errMsTitle: 'Silakan masukkan judul momen.',
  errMsDate: 'Silakan pilih tanggal yang valid.',

  memoriesTitle: 'Dinding foto kenangan',
  memoriesSubtitle: 'Galeri hangat berisi foto, perjalanan, dan hasil photobox.',
  addMemory: 'Tambah foto',
  filterFavorites: 'Favorit',
  tagDate: 'Kencan',
  tagTravel: 'Liburan',
  tagEveryday: 'Sehari-hari',
  tagPhotobox: 'Photobox',
  tagMilestone: 'Momen penting',
  noMemoriesYet: 'Belum ada kenangan di sini',
  noMemoriesSub: 'Ganti filter atau unggah foto pertamamu.',
  favorite: 'Favoritkan',
  favorited: 'Difavoritkan',
  saveAsFavorite: 'Simpan ke favorit',
  addMemoryHeading: 'Tambah ke dinding foto',
  uploadPhotoLabel: 'Unggah foto (kompres otomatis)',
  orPickSample: 'Atau pilih contoh:',
  memTitlePh: 'mis. Jalan sore di toko buku',
  fieldTag: 'Label',
  fieldLocation: 'Lokasi',
  memLocPh: 'Di mana foto ini diambil?',
  fieldCaption: 'Keterangan',
  memCaptionPh: 'Tulis cerita singkat di balik foto ini…',
  saveMemoryBtn: 'Simpan foto',
  errMemTitle: 'Silakan tambahkan judul kenangan.',
  errMemImage: 'Silakan unggah foto atau pilih contoh.',
  errMemTooBig: 'Silakan pilih foto dengan ukuran lebih kecil.',
  errMemInvalid: 'Tidak dapat memuat file gambar itu.',

  photoboxTitle: 'Photobox digital',
  photoboxReadyMsg: 'Roll studio siap. Aktifkan kamera atau coba film contoh.',
  photoboxNoCamMsg: 'Kamera tidak tersedia — mode Studio siap digunakan.',
  photoboxCamLiveMsg: 'Kamera aktif. Pose dan ambil 4 foto.',
  photoboxCamSkipMsg: 'Izin kamera dilewati — mode Studio siap digunakan.',
  photoboxCamPausedMsg: 'Kamera dijeda. Aktifkan kapan saja atau pakai mode Studio.',
  enableWebcam: 'Aktifkan kamera',
  pauseCamera: 'Matikan kamera',
  liveWebcamBadge: 'Kamera langsung',
  studioReelBadge: 'Pratinjau studio',
  frameLabel: 'Bingkai',
  shoot4Frames: 'Ambil 4 foto beruntun',
  instantStrip: 'Strip instan',
  snap1: 'Jepret 1',
  clearBtn: 'Hapus',
  layoutLabel: 'Tata letak',
  layoutStrip: 'Strip 4 Foto',
  layoutGrid: 'Grid 2×2',
  stripCaptionLabel: 'Judul strip',
  filmFilterLabel: 'Filter film',
  paperFrameLabel: 'Warna bingkai',
  saveToWall: 'Simpan ke kenangan',
  downloadJpg: 'Unduh JPG',
  savedToWallToast: 'Strip foto tersimpan ke dinding kenangan.',
  filterOriginal: 'Asli',
  filterWarm: 'Hangat',
  filterBw: 'Hitam Putih',
  filterRose: 'Mawar Lembut',
  filterVintage: 'Klasik',
  frameWhite: 'Putih Klasik',
  frameObsidian: 'Hitam',
  frameBlush: 'Merah Muda',
  frameSage: 'Hijau Sage',
  photoboxModeLabel: 'Mode',
  modeSolo: 'Solo',
  modeDuo: 'Duo',
  countdownLabel: 'Hitung mundur',
  cancelTimer: 'Hentikan',
  duoSubtitle: 'Hubungkan dua perangkat dengan kode unik untuk foto berdampingan secara bersamaan.',
  duoHostHeading: 'Jadi host sesi Duo',
  duoHostDesc: 'Buat kode unik lalu bagikan ke pasanganmu agar bisa bergabung.',
  duoHostBtn: 'Buat kode & jadi host',
  duoJoinHeading: 'Gabung dengan kode host',
  duoJoinDesc: 'Masukkan kode unik yang muncul di layar pasanganmu.',
  duoCodePlaceholder: 'DUO-XXXXXX',
  duoJoinBtn: 'Gabung Duo',
  duoSessionCode: 'Kode sesi',
  duoWaitingPartner: 'Menunggu pasanganmu bergabung…',
  duoPartnerConnected: 'Pasangan terhubung',
  duoHostRole: 'Host',
  duoGuestRole: 'Tamu',
  duoLeaveBtn: 'Keluar Duo',
  duoEndBtn: 'Akhiri sesi',
  duoStart4Shot: 'Ambil 4 foto Duo',
  duoSnap1Shot: 'Jepret 1 Duo',
  duoErrInvalid: 'Masukkan kode Duo yang valid (contoh: DUO-8K4M2P).',
  duoErrNotFound: 'Sesi Duo tidak ditemukan. Periksa kembali kodenya.',
  duoErrFull: 'Sesi Duo ini sudah terisi dua perangkat.',
  duoDemoHint: 'Di Demo langsung, Duo tersinkron antar tab di perangkat ini. Masuk dengan Google untuk menghubungkan dua HP/laptop berbeda.',
  duoWaitingFrame: 'Menunggu…',
  duoHostControlledNote: 'Host mengatur filter, bingkai, tata letak, dan timer. Keduanya bisa menekan jepret.',
  duoSyncedNotice: 'Sinkron aktif — hitung mundur dan jepret berjalan bersamaan di kedua perangkat.',
  duoSessionEnded: 'Host telah mengakhiri sesi Duo ini.',
  stripSubtextLabel: 'Baris bawah (tanggal / catatan)',
  stripCaptionPh: 'Nama atau teks bebas…',
  stripSubtextPh: 'Tanggal, lokasi, atau catatan…',
  presetDate: 'Tanggal',
  presetDayWord: 'Hari ke-',
  presetHide: 'Sembunyikan',
  tapToEditText: 'Ketuk untuk ubah',
  doneEditing: 'Selesai',

  navPet: 'Peliharaan',
  onlineMode: 'Online (2 HP)',
  passAndPlayMode: 'Satu HP',
  onlineHostTitle: 'Buat ruang main',
  onlineHostDesc: 'Buat kode unik lalu bagikan ke pasanganmu yang jauh untuk main bareng.',
  onlineCreateBtn: 'Buat kode & jadi host',
  onlineJoinTitle: 'Gabung dengan kode',
  onlineJoinDesc: 'Masukkan kode PLAY dari pasanganmu untuk langsung bergabung.',
  onlineJoinBtn: 'Gabung permainan',
  onlineCodePlaceholder: 'PLAY-XXXXXX',
  onlineWaitingPartner: 'Menunggu pasanganmu bergabung…',
  onlineConnected: 'Terhubung langsung',
  onlineYourTurn: 'Giliranmu',
  onlineWaitingMove: 'Menunggu giliran pasangan…',
  onlineOpponentCards: 'kartu',
  onlineLeaveBtn: 'Keluar game',
  onlineSessionEnded: 'Host telah mengakhiri permainan ini.',
  onlineWrongGame: 'Kode tersebut untuk permainan yang berbeda.',
  onlineDemoHint: 'Mode demo tersinkron antar dua tab browser dengan kode yang sama.',
  onlineBothReady: 'Kedua pemain terhubung',
  onlineRematch: 'Main ulang',

  petTitle: 'Peliharaan bersama',
  petSubtitle: 'Rawat peliharaan kalian setiap hari dan lihat siapa yang paling perhatian.',
  petAdoptTitle: 'Adopsi peliharaan kalian',
  petAdoptSubtitle: 'Pilih teman kecil untuk dirawat bersama dari jauh. Kalian berdua bisa memberi makan, bermain, memandikan, dan menidurkannya.',
  petNameLabel: 'Nama peliharaan',
  petNamePlaceholder: 'mis. Mochi',
  petSpeciesLabel: 'Pilih jenis',
  petAdoptBtn: 'Adopsi bersama',
  petSpeciesCat: 'Kucing Mochi',
  petSpeciesBunny: 'Kelinci Kapas',
  petSpeciesShiba: 'Shiba Ceria',
  petSpeciesFrog: 'Katak Daun',
  petMoodLabel: 'Suasana',
  petMoodEcstatic: 'Sangat senang',
  petMoodHappy: 'Bahagia',
  petMoodOkay: 'Cukup baik',
  petMoodHungry: 'Lapar',
  petMoodSleepy: 'Mengantuk',
  petMoodSad: 'Butuh kasih',
  petStageBaby: 'Bayi',
  petStageYoung: 'Remaja',
  petStageAdult: 'Dewasa',
  petStageThriving: 'Istimewa',
  petLevelLabel: 'Level',
  petStatHunger: 'Kenyang',
  petStatHappiness: 'Senang',
  petStatClean: 'Bersih',
  petStatEnergy: 'Energi',
  petActionFeed: 'Beri makan',
  petActionPlay: 'Main',
  petActionClean: 'Mandikan',
  petActionSleep: 'Tidurkan',
  petActionTreat: 'Beri camilan',
  petCareBoardTitle: 'Siapa paling merawat?',
  petCareBoardSub: 'Setiap aksi menambah poin rawat agar kalian bisa melihat siapa yang paling menyayangi si kecil.',
  petLeaderNone: 'Belum ada aktivitas rawat hari ini',
  petLeaderTie: 'Skor seimbang',
  petLeadsSuffix: 'sedang unggul',
  petTotalPts: 'poin',
  petActionsCount: 'aksi',
  petTodayCount: 'hari ini',
  petBothCaredToday: 'Kalian berdua merawat hari ini!',
  petRecentLog: 'Riwayat rawat',
  petLogEmpty: 'Beri makan atau ajak main untuk memulai riwayat rawat.',
  petOpenBtn: 'Lihat peliharaan',
  petDashTitle: 'Peliharaan bersama',
  petRenameBtn: 'Ubah nama',
  petSaveNameBtn: 'Simpan',
  petSwitchDemoActor: 'Rawat sebagai (demo)',
  petActedSuffix: {
    feed: 'memberi makan',
    play: 'mengajak main',
    clean: 'memandikan',
    sleep: 'menidurkan',
    treat: 'memberi camilan ke',
  },
  petJustNow: 'baru saja',
  petMinutesAgo: 'm lalu',
  petHoursAgo: 'j lalu',
  petDaysAgo: 'h lalu',

  roomSettingsTitle: 'Ruang & pengaturan',
  roomModalSubLocal: 'Berjalan dalam mode demo langsung. Masuk untuk sinkronisasi antar perangkat.',
  roomModalSubCloud: 'Tersinkron ke Cloud Firestore sebagai',
  joinDifferentRoom: 'Gabung ke ruang lain dengan kode',
  partnerAName: 'Nama Pasangan A',
  partnerBName: 'Nama Pasangan B',
  partnerOnlySelfHint: 'Kamu hanya bisa mengubah namamu sendiri.',
  partnerLocksTheirName: 'Pasanganmu yang mengatur namanya sendiri.',
  anniversaryDate: 'Tanggal momen bersama',
  saveRoomDetails: 'Simpan',
  signOut: 'Keluar',
  saved: 'Tersimpan',
  errEnterYourName: 'Silakan masukkan namamu.',
  errPickValidDate: 'Silakan pilih tanggal yang valid.',
  setupStepBasics: 'Info dasar',
  setupStepFavorites: 'Favoritmu',
  setupFavTitle: 'Favorit kenal aku',
  setupFavSubtitle: 'Opsional — bagikan hal kecil kesukaanmu agar pasanganmu selalu ingat.',
  setupNextBtn: 'Lanjut: Favorit',
  setupBackBtn: 'Kembali',
  setupSkipFavBtn: 'Lewati & selesai',
  prefOnlySelfHint: 'Pasanganmu yang mengisi daftar favoritnya sendiri.',
  resetRoomTitle: 'Reset ruang',
  resetRoomHint: 'Hapus semua kencan, target, aktivitas, hitung mundur, kenangan, catatan, dan skor permainan agar kembali bersih.',
  resetRoomBtn: 'Bersihkan isi ruang',
  resetRoomConfirm: 'Ya, hapus semua',
  resetRoomDone: 'Ruang sudah bersih.',
  birthdaysTitle: 'Ulang tahun',
  editDates: 'Ubah tanggal',
  birthdayMissingHint: 'Atur di pengaturan Ruang',
};

const es: TranslationDict = {
  navOverview: 'Panel',
  navGames: 'Juegos',
  navPlanner: 'Planes',
  navMemories: 'Recuerdos',
  navPhotobox: 'Fotomatón',
  navPlannerShort: 'Planes',
  signIn: 'Entrar',
  roomLabel: 'Sala',
  demoModeBadge: 'Demo en vivo',
  exitDemo: 'Salir demo',
  language: 'Idioma',

  loginTagline: 'Un espacio privado y tranquilo para dos.',
  continueGoogle: 'Continuar con Google',
  orJoinPartner: 'O introduce el código de sala',
  roomCodeLabel: 'Código de sala',
  roomCodePlaceholder: 'KND-XXXXXX',
  roomCodeHelp: 'Pega el código compartido desde la configuración de tu pareja.',
  joinRoom: 'Unirse',
  tryLiveDemo: 'Probar demo en vivo',
  invalidRoomCode: 'Introduce un código válido (al menos 6 caracteres).',
  signInToJoinHint: 'Inicia sesión con Google primero para unirte automáticamente.',

  setupCreatorTitle: 'Configura vuestro espacio',
  setupCreatorSubtitle: 'Empieza desde cero. Solo indica tus datos y la fecha especial compartida.',
  setupPartnerTitle: 'Bienvenido a la sala',
  setupPartnerSubtitle: 'La fecha compartida ya está lista. Solo agrega tu nombre y cumpleaños.',
  yourName: 'Tu nombre',
  yourBirthday: 'Tu cumpleaños',
  relationshipTypeLabel: 'Tipo de fecha',
  relDating: 'Inicio de noviazgo',
  relAnniversary: 'Aniversario',
  relWedding: 'Fecha de boda',
  relCustom: 'Fecha especial',
  startDateLabel: 'Fecha de inicio',
  sharedDatesLockedNote: 'Ya configurado por tu pareja',
  finishSetup: 'Guardar y continuar',
  setupErrorName: 'Introduce tu nombre.',
  setupErrorDate: 'Elige una fecha válida.',
  waitingForPartner: 'Esperando a tu pareja',
  partnerBirthday: 'Cumpleaños de pareja',

  togetherSince: 'Juntos desde',
  daysTogether: 'Días juntos',
  nextAnniversary: 'Próximo aniversario',
  nextWedding: 'Aniv. de boda',
  nextDating: 'Aniv. de noviazgo',
  todayWord: 'Hoy',
  passedWord: 'Pasó',
  sharedGoals: 'Metas compartidas',
  bestStreak: 'Mejor racha',
  dailyCheckIn: 'Estado diario',
  quickMoodSubtitle: 'Comparte cómo te sientes y deja una nota.',
  thinkingOfYou: 'Pensando en ti',
  nudgeSent: 'Enviado',
  nudgeMessage: 'te envió un saludo rápido.',
  currentMood: 'Ánimo',
  moods: {
    Happy: 'Feliz',
    Grateful: 'Agradecido',
    Cozy: 'A gusto',
    Excited: 'Emocionado',
    Tired: 'Cansado',
    'Missing You': 'Te extraño',
  },
  pinnedLoveNote: 'Nota fijada',
  loveNotePlaceholder: 'Escribe una nota corta para tu pareja…',
  pinNote: 'Guardar nota',
  notePinned: 'Guardado para los dos',
  signedBy: 'De',
  yourRoomCode: 'Código de sala',
  copyCode: 'Copiar',
  copied: 'Copiado',
  nextDate: 'Próxima cita',
  upcomingMilestone: 'Próxima fecha',
  memoryWall: 'Recuerdos',
  keepsakes: 'guardados',
  openDatePlanner: 'Abrir planes',
  manageCountdowns: 'Ver cuentas',
  browseMemories: 'Ver mural',
  openPhotobox: 'Fotomatón',
  playGames: 'Jugar',
  knowMe: 'Favoritos',
  showFavorites: 'Mostrar favoritos',
  hideFavorites: 'Ocultar favoritos',
  editFavorites: 'Editar',
  cancel: 'Cancelar',
  saveFavorites: 'Guardar',
  prefCoffee: 'Café',
  prefMeal: 'Comida',
  prefScent: 'Aroma',
  prefAllergies: 'Alergias',
  prefSizes: 'Tallas',
  prefWishlist: 'Lista de deseos',
  emptyNone: '—',
  emptyAddFirstDate: 'Aún no hay citas',
  emptyAddFirstMemory: 'Aún no hay fotos',
  emptyAddFirstMilestone: 'Aún no hay cuentas',
  notSetYet: 'Sin definir',

  gamesTitle: 'Juegos en pareja',
  soundOn: 'Sonido sí',
  soundOff: 'Sonido no',
  scoreboard: 'Marcador',
  heartsLabel: 'Corazones',
  starsLabel: 'Estrellas',
  gameWyr: 'Esto o Aquello',
  gameWyrSub: 'Elige en secreto y luego revela si coincidís.',
  gameMemory: 'Memoria',
  gameMemorySub: 'Encuentra los seis pares ocultos.',
  gameTtt: 'Corazones',
  gameTttSub: 'Turnos en pareja o contra el bot.',
  gameQuestions: 'Preguntas',
  gameQuestionsSub: 'Cartas de conversación para tardes tranquilas.',
  gameMonopoly: 'Monopoly',
  gameMonopolySub: 'Gana con 5 lugares, bancarrota o más valor en el turno 16.',
  gameSnakes: 'Serpientes',
  gameSnakesSub: 'Llega primero a la casilla 64.',
  gameUno: 'UNO',
  gameUnoSub: 'Combina color o número y quédate sin cartas primero.',
  rollDice: 'Tirar dado',
  buyProperty: 'Comprar',
  skipBuy: 'Pasar',
  endTurn: 'Terminar turno',
  newGame: 'Nuevo juego',
  restart: 'Reiniciar',
  playAgain: 'Jugar de nuevo',
  turnLabel: 'Turno',
  winsLabel: 'gana',
  twoPlayers: 'Dos jugadores',
  vsBot: 'vs Bot',
  botName: 'Bot',
  movesLabel: 'Movimientos',
  tieGame: '¡Empate!',
  friendlyDraw: 'Empate',

  wyrWhichOne: '¿Cuál elegirían juntos?',
  wyrOption: 'Opción',
  wyrSecretTurn: '— turno (secreto)',
  wyrPassTurn: '— turno (pasa el dispositivo)',
  wyrExactMatch: '¡Coincidencia exacta!',
  wyrDifferent: 'Elecciones distintas',
  wyrBoth: 'Ambos',
  wyrPickedBy: 'Elegido por',
  wyrTapLock: 'Toca para fijar',
  wyrHiddenHint: 'Las elecciones se revelan cuando ambos eligen.',
  wyrMatchMsg: 'Están en la misma sintonía.',
  wyrDebateMsg: 'Buen tema para charlar esta noche.',
  wyrNextPrompt: 'Siguiente',
  wyrPromptOf: 'Pregunta',
  qAll: 'Todas',
  qRomantic: 'Romántico',
  qFun: 'Divertido',
  qDeep: 'Profundo',
  qFuture: 'Futuro',
  qCardOf: 'Carta',
  qFollowUp: 'Pregunta extra',
  qTapFollowUp: 'Toca para ver extra',
  qFollowUpBody: 'Respondan 60 segundos cada uno sin interrumpir y compartan algo que agradecen.',
  qShuffle: 'Mezclar',
  qNextCard: 'Siguiente carta',
  memoryLabels: {
    coffee: 'Café de mañana',
    compass: 'Viaje',
    camera: 'Película',
    music: 'Baile lento',
    moon: 'Paseo nocturno',
    utensils: 'Noche de pasta',
  },

  roundLabel: 'Turno',
  propsLabel: 'Lugares',
  netWorthLabel: 'Valor',
  monopolyStartMsg: 'Tira los dados. Gana con 5 lugares o mayor valor en el turno 16.',
  monopolySpace: {
    start: 'Inicio',
    bakery: 'Panadería',
    loveNote: 'Nota',
    cafe: 'Café',
    break: 'Pausa',
    bookshop: 'Librería',
    pottery: 'Cerámica',
    tax: 'Cuenta',
    movie: 'Cine',
    market: 'Mercado',
    jazz: 'Jazz',
    coffee: 'Café',
    beach: 'Playa',
    kyoto: 'Kioto',
  },
  monopolyCard: {
    jacket: 'Encontraste $100 en tu abrigo!',
    bouquet: 'Ramo sorpresa (-$80).',
    trivia: 'Ganaron la trivia (+$90).',
    gelato: 'Helado nocturno (-$60).',
    cashback: 'Reembolso de cita (+$70).',
  },
  monopolyRolled: 'sacó',
  monopolyBuyOffer: 'Disponible por',
  monopolyCantAfford: 'Saldo insuficiente',
  monopolyPaidRent: 'pagó alquiler a',
  monopolyOwnSpot: '¡Tu propio lugar!',
  monopolyPaidTax: 'pagó',
  monopolyBought: 'compró',
  monopolyPassed: 'pasó en',
  monopolyWinBankrupt: 'en bancarrota — gana:',
  monopolyWinMajority: 'consiguió 5 lugares y gana!',
  monopolyWinNetWorth: '¡Turno 16! Gana mayor valor:',
  snakesStartMsg: 'Primero en llegar a 64 gana.',
  snakesRolled: 'sacó',
  snakesLadder: 'subió escalera',
  snakesSnake: 'bajó serpiente',
  snakesWin: 'llegó a 64 y gana!',
  unoDrawCard: 'Robar carta',
  unoPassTurn: 'Pasar',
  unoChooseColor: 'Elige color',
  unoCardsLeft: 'cartas',
  unoPassDevice: 'Pasa el dispositivo a',
  unoRevealHand: 'Ver mis cartas',
  unoShout: '¡UNO!',
  unoStartMsg: 'Combina color o número para jugar.',
  unoPlayed: 'jugó',
  unoSkipped: 'usó acción — ¡juega de nuevo!',
  unoDrew2: 'jugó +2! Rival roba 2.',
  unoDrew4: 'jugó Wild +4! Rival roba 4.',
  unoDrew: 'robó una carta.',
  unoPassed: 'pasó turno.',
  unoWins: 'se quedó sin cartas y gana!',
  unoColorRed: 'Rojo',
  unoColorYellow: 'Amarillo',
  unoColorGreen: 'Verde',
  unoColorBlue: 'Azul',

  plannerTitle: 'Citas, metas y hábitos',
  plannerSubtitle: 'Organiza citas, objetivos y cuentas regresivas.',
  tabDates: 'Citas',
  tabGoals: 'Metas',
  tabActivities: 'Hábitos',
  tabMilestones: 'Cuentas',
  filterAllVibes: 'Todo estilo',
  filterAnyBudget: 'Presupuesto',
  vibeCozy: 'A gusto',
  vibeOutdoors: 'Aire libre',
  vibeFoodie: 'Gastronómico',
  vibeCreative: 'Creativo',
  vibeAdventure: 'Aventura',
  budgetFree: 'Gratis',
  statusIdea: 'Idea',
  statusPlanned: 'Planeada',
  statusCompleted: 'Hecha',
  pickDateForUs: 'Elegir una cita',
  tonightsPick: 'Elección de hoy',
  scheduleToday: 'Programar hoy',
  noDatesYet: 'Aún no hay ideas que coincidan.',
  addDateHeading: 'Añadir idea de cita',
  fieldTitle: 'Título',
  dateTitlePh: 'ej. Cena en terraza',
  fieldVibe: 'Estilo',
  fieldBudget: 'Presupuesto',
  fieldLocationOpt: 'Lugar (opcional)',
  dateLocPh: 'Barrio o sitio',
  fieldPlannedDateOpt: 'Fecha (opcional)',
  saveDateBtn: 'Guardar idea',
  errDateTitle: 'Escribe un título para la cita.',
  allFilter: 'Todas',
  catTravel: 'Viajes',
  catHome: 'Hogar',
  catFinance: 'Finanzas',
  catWellness: 'Bienestar',
  catFun: 'Diversión',
  overallLabel: 'Total',
  noGoalsYet: 'Aún no hay metas en esta categoría.',
  targetLabel: 'Meta',
  addGoalHeading: 'Añadir meta',
  goalTitlePh: 'ej. Viaje de primavera',
  fieldCategory: 'Categoría',
  fieldOwner: 'Responsable',
  ownerBoth: 'Ambos',
  fieldTargetDateOpt: 'Fecha meta (opcional)',
  addGoalBtn: 'Añadir meta',
  errGoalTitle: 'Escribe un título para la meta.',
  noActivitiesYet: 'Aún no hay hábitos compartidos.',
  cadenceDaily: 'Diario',
  cadenceWeekly: 'Semanal',
  addRitualHeading: 'Añadir hábito',
  actNameLabel: 'Nombre',
  actNamePh: 'ej. Caminata de 20 min',
  fieldCadence: 'Frecuencia',
  addActBtn: 'Añadir hábito',
  errActTitle: 'Escribe un nombre.',
  noMilestonesYet: 'Aún no hay cuentas regresivas.',
  catAnniversary: 'Aniversario',
  catTrip: 'Viaje',
  catBirthday: 'Cumpleaños',
  catMilestone: 'Hito',
  repeatsYearly: 'Anual',
  addCountdownHeading: 'Añadir cuenta regresiva',
  msTitlePh: 'ej. Viaje de verano',
  fieldDate: 'Fecha',
  repeatYearlyCheck: 'Repetir cada año',
  fieldNoteOpt: 'Nota (opcional)',
  msNotePh: 'Nota breve',
  saveCountdownBtn: 'Guardar',
  errMsTitle: 'Escribe un título.',
  errMsDate: 'Elige una fecha válida.',

  memoriesTitle: 'Mural de recuerdos',
  memoriesSubtitle: 'Fotos, viajes y tiras del fotomatón.',
  addMemory: 'Añadir foto',
  filterFavorites: 'Favoritos',
  tagDate: 'Citas',
  tagTravel: 'Viajes',
  tagEveryday: 'Día a día',
  tagPhotobox: 'Fotomatón',
  tagMilestone: 'Hitos',
  noMemoriesYet: 'Aún no hay recuerdos',
  noMemoriesSub: 'Cambia filtros o sube tu primera foto.',
  favorite: 'Favorito',
  favorited: 'En favoritos',
  saveAsFavorite: 'Guardar favorito',
  addMemoryHeading: 'Añadir al mural',
  uploadPhotoLabel: 'Subir foto (comprimida)',
  orPickSample: 'O elige muestra:',
  memTitlePh: 'ej. Paseo de domingo',
  fieldTag: 'Etiqueta',
  fieldLocation: 'Ubicación',
  memLocPh: '¿Dónde fue?',
  fieldCaption: 'Descripción',
  memCaptionPh: 'Escribe un breve recuerdo…',
  saveMemoryBtn: 'Guardar foto',
  errMemTitle: 'Añade un título.',
  errMemImage: 'Sube una foto o elige muestra.',
  errMemTooBig: 'Elige una imagen más pequeña.',
  errMemInvalid: 'No se pudo leer la imagen.',

  photoboxTitle: 'Fotomatón digital',
  photoboxReadyMsg: 'Rollo listo. Activa cámara o usa las fotos de muestra.',
  photoboxNoCamMsg: 'Cámara no disponible — modo estudio listo.',
  photoboxCamLiveMsg: 'Cámara conectada. ¡Sonrían!',
  photoboxCamSkipMsg: 'Permiso omitido — modo estudio listo.',
  photoboxCamPausedMsg: 'Cámara en pausa.',
  enableWebcam: 'Activar cámara',
  pauseCamera: 'Pausar cámara',
  liveWebcamBadge: 'Cámara en vivo',
  studioReelBadge: 'Vista de estudio',
  frameLabel: 'Foto',
  shoot4Frames: 'Tomar 4 fotos',
  instantStrip: 'Tira instantánea',
  snap1: 'Tomar 1',
  clearBtn: 'Limpiar',
  layoutLabel: 'Diseño',
  layoutStrip: 'Tira 4 fotos',
  layoutGrid: 'Cuadrícula 2×2',
  stripCaptionLabel: 'Título',
  filmFilterLabel: 'Filtro',
  paperFrameLabel: 'Marco',
  saveToWall: 'Guardar en mural',
  downloadJpg: 'Descargar JPG',
  savedToWallToast: 'Tira guardada en el mural.',
  filterOriginal: 'Original',
  filterWarm: 'Cálido',
  filterBw: 'Blanco y Negro',
  filterRose: 'Rosa suave',
  filterVintage: 'Vintage',
  frameWhite: 'Blanco',
  frameObsidian: 'Negro',
  frameBlush: 'Rosa pálido',
  frameSage: 'Salvia',
  photoboxModeLabel: 'Modo',
  modeSolo: 'Solo',
  modeDuo: 'Duo',
  countdownLabel: 'Cuenta atrás',
  cancelTimer: 'Detener',
  duoSubtitle: 'Empareja dos dispositivos con un código único para tomar fotos lado a lado.',
  duoHostHeading: 'Crear sesión Duo',
  duoHostDesc: 'Genera un código único para compartir con tu pareja.',
  duoHostBtn: 'Crear y generar código',
  duoJoinHeading: 'Unirse con código',
  duoJoinDesc: 'Introduce el código único de la pantalla de tu pareja.',
  duoCodePlaceholder: 'DUO-XXXXXX',
  duoJoinBtn: 'Unirse a Duo',
  duoSessionCode: 'Código de sesión',
  duoWaitingPartner: 'Esperando a que tu pareja se una…',
  duoPartnerConnected: 'Pareja conectada',
  duoHostRole: 'Anfitrión',
  duoGuestRole: 'Invitado',
  duoLeaveBtn: 'Salir de Duo',
  duoEndBtn: 'Finalizar sesión',
  duoStart4Shot: 'Tomar 4 fotos Duo',
  duoSnap1Shot: 'Tomar 1 Duo',
  duoErrInvalid: 'Introduce un código Duo válido (ej. DUO-8K4M2P).',
  duoErrNotFound: 'No se encontró la sesión Duo. Revisa el código.',
  duoErrFull: 'Esta sesión Duo ya tiene dos dispositivos.',
  duoDemoHint: 'En Demo en vivo, Duo sincroniza pestañas de este navegador. Inicia sesión con Google para unir dos dispositivos.',
  duoWaitingFrame: 'Esperando…',
  duoHostControlledNote: 'El anfitrión elige filtro, marco, diseño y temporizador. Ambos pueden disparar.',
  duoSyncedNotice: 'Sincronización activa: la cuenta atrás y el obturador se disparan a la vez.',
  duoSessionEnded: 'El anfitrión cerró esta sesión Duo.',
  stripSubtextLabel: 'Línea inferior (fecha / nota)',
  stripCaptionPh: 'Nombres o título libre…',
  stripSubtextPh: 'Fecha, lugar o nota…',
  presetDate: 'Fecha',
  presetDayWord: 'Día',
  presetHide: 'Ocultar',
  tapToEditText: 'Toca para editar',
  doneEditing: 'Listo',

  navPet: 'Mascota',
  onlineMode: 'Online (2 móviles)',
  passAndPlayMode: 'Mismo móvil',
  onlineHostTitle: 'Crear partida',
  onlineHostDesc: 'Crea un código único y compártelo con tu pareja a distancia.',
  onlineCreateBtn: 'Crear código',
  onlineJoinTitle: 'Unirse con código',
  onlineJoinDesc: 'Introduce el código PLAY que te compartió tu pareja.',
  onlineJoinBtn: 'Unirse',
  onlineCodePlaceholder: 'PLAY-XXXXXX',
  onlineWaitingPartner: 'Esperando a tu pareja…',
  onlineConnected: 'Conectados en vivo',
  onlineYourTurn: 'Tu turno',
  onlineWaitingMove: 'Esperando el turno de tu pareja…',
  onlineOpponentCards: 'cartas',
  onlineLeaveBtn: 'Salir',
  onlineSessionEnded: 'El anfitrión terminó la partida.',
  onlineWrongGame: 'Ese código es de otro juego.',
  onlineDemoHint: 'El modo demo sincroniza dos pestañas con el mismo código.',
  onlineBothReady: 'Ambos jugadores conectados',
  onlineRematch: 'Revancha',

  petTitle: 'Nuestra mascota',
  petSubtitle: 'Cuidad juntos a vuestro compañero cada día y ved quién lo mima más.',
  petAdoptTitle: 'Adopta a tu mascota',
  petAdoptSubtitle: 'Elige una mascota para cuidar a distancia. Ambos podéis alimentarla, jugar, bañarla y dormirla.',
  petNameLabel: 'Nombre',
  petNamePlaceholder: 'ej. Mochi',
  petSpeciesLabel: 'Elige una especie',
  petAdoptBtn: 'Adoptar juntos',
  petSpeciesCat: 'Gato Mochi',
  petSpeciesBunny: 'Conejito',
  petSpeciesShiba: 'Shiba Soleado',
  petSpeciesFrog: 'Ranita',
  petMoodLabel: 'Ánimo',
  petMoodEcstatic: 'Feliz al máximo',
  petMoodHappy: 'Contento',
  petMoodOkay: 'Bien',
  petMoodHungry: 'Hambriento',
  petMoodSleepy: 'Con sueño',
  petMoodSad: 'Necesita cariño',
  petStageBaby: 'Bebé',
  petStageYoung: 'Joven',
  petStageAdult: 'Adulto',
  petStageThriving: 'Real',
  petLevelLabel: 'Nivel',
  petStatHunger: 'Saciedad',
  petStatHappiness: 'Alegría',
  petStatClean: 'Limpieza',
  petStatEnergy: 'Energía',
  petActionFeed: 'Alimentar',
  petActionPlay: 'Jugar',
  petActionClean: 'Bañar',
  petActionSleep: 'Siesta',
  petActionTreat: 'Premio',
  petCareBoardTitle: '¿Quién cuida mejor?',
  petCareBoardSub: 'Cada acción suma puntos para ver quién mima más a vuestra mascota.',
  petLeaderNone: 'Aún sin cuidados hoy',
  petLeaderTie: 'Empate perfecto',
  petLeadsSuffix: 'va ganando',
  petTotalPts: 'pts',
  petActionsCount: 'acciones',
  petTodayCount: 'hoy',
  petBothCaredToday: '¡Ambos la cuidasteis hoy!',
  petRecentLog: 'Cuidados recientes',
  petLogEmpty: 'Alimenta o juega con tu mascota para empezar.',
  petOpenBtn: 'Ver mascota',
  petDashTitle: 'Mascota compartida',
  petRenameBtn: 'Renombrar',
  petSaveNameBtn: 'Guardar',
  petSwitchDemoActor: 'Cuidar como (demo)',
  petActedSuffix: {
    feed: 'alimentó a',
    play: 'jugó con',
    clean: 'bañó a',
    sleep: 'acostó a',
    treat: 'dio un premio a',
  },
  petJustNow: 'ahora mismo',
  petMinutesAgo: 'm',
  petHoursAgo: 'h',
  petDaysAgo: 'd',

  roomSettingsTitle: 'Sala y ajustes',
  roomModalSubLocal: 'En modo demo. Inicia sesión para sincronizar.',
  roomModalSubCloud: 'Sincronizado como',
  joinDifferentRoom: 'Unirse a otra sala por código',
  partnerAName: 'Nombre Pareja A',
  partnerBName: 'Nombre Pareja B',
  partnerOnlySelfHint: 'Solo puedes editar tu propio nombre.',
  partnerLocksTheirName: 'Tu pareja edita su propio nombre.',
  anniversaryDate: 'Fecha compartida',
  saveRoomDetails: 'Guardar',
  signOut: 'Salir',
  saved: 'Guardado',
  errEnterYourName: 'Introduce tu nombre.',
  errPickValidDate: 'Elige una fecha válida.',
  setupStepBasics: 'Datos básicos',
  setupStepFavorites: 'Tus favoritos',
  setupFavTitle: 'Favoritos para conocerte',
  setupFavSubtitle: 'Opcional: comparte algunos detalles para que tu pareja siempre los recuerde.',
  setupNextBtn: 'Siguiente: Favoritos',
  setupBackBtn: 'Atrás',
  setupSkipFavBtn: 'Omitir y finalizar',
  prefOnlySelfHint: 'Tu pareja completa sus propios favoritos.',
  resetRoomTitle: 'Reiniciar sala',
  resetRoomHint: 'Borra todas las citas, metas, hábitos, cuentas regresivas, recuerdos, notas y puntajes para empezar de cero.',
  resetRoomBtn: 'Limpiar datos de la sala',
  resetRoomConfirm: 'Confirmar y borrar todo',
  resetRoomDone: 'Sala limpia.',
  birthdaysTitle: 'Cumpleaños',
  editDates: 'Editar fechas',
  birthdayMissingHint: 'Configurar en la sala',
};

const ja: TranslationDict = {
  navOverview: 'ホーム',
  navGames: 'ゲーム',
  navPlanner: '予定',
  navMemories: '思い出',
  navPhotobox: 'フォトボックス',
  navPlannerShort: '予定',
  signIn: 'ログイン',
  roomLabel: 'ルーム',
  demoModeBadge: 'デモ',
  exitDemo: 'デモ終了',
  language: '言語',

  loginTagline: 'ふたりのための静かなプライベート空間。',
  continueGoogle: 'Googleで続ける',
  orJoinPartner: 'またはルームコードを入力',
  roomCodeLabel: 'ルームコード',
  roomCodePlaceholder: 'KND-XXXXXX',
  roomCodeHelp: 'パートナーのルーム設定から共有されたコードを入力してください。',
  joinRoom: '参加する',
  tryLiveDemo: 'ライブデモを試す',
  invalidRoomCode: '6文字以上の正しいルームコードを入力してください。',
  signInToJoinHint: '先にGoogleでログインすると自動で参加します。',

  setupCreatorTitle: 'ルームの初期設定',
  setupCreatorSubtitle: '空の状態から始めます。あなたの情報とふたりの記念日を入力してください。',
  setupPartnerTitle: 'ルームへようこそ',
  setupPartnerSubtitle: '記念日は設定済みです。あなたの名前と誕生日だけ入力してください。',
  yourName: 'あなたの名前',
  yourBirthday: 'あなたの誕生日',
  relationshipTypeLabel: '記念日の種類',
  relDating: '交際開始日',
  relAnniversary: '記念日',
  relWedding: '結婚記念日',
  relCustom: '特別な日',
  startDateLabel: '開始日',
  sharedDatesLockedNote: 'パートナーによって設定済み',
  finishSetup: '保存して始める',
  setupErrorName: '名前を入力してください。',
  setupErrorDate: '正しい日付を選択してください。',
  waitingForPartner: 'パートナー待ち',
  partnerBirthday: 'パートナーの誕生日',

  togetherSince: '一緒の日から',
  daysTogether: '一緒の日数',
  nextAnniversary: '次の記念日',
  nextWedding: '次の結婚記念日',
  nextDating: '次の交際記念日',
  todayWord: '今日',
  passedWord: '終了',
  sharedGoals: '共通の目標',
  bestStreak: '連続記録',
  dailyCheckIn: '今日のチェックイン',
  quickMoodSubtitle: '今の気分と短いメッセージを共有しよう。',
  thinkingOfYou: '想ってるよ',
  nudgeSent: '送信しました',
  nudgeMessage: 'がメッセージを送りました。',
  currentMood: '気分',
  moods: {
    Happy: 'ハッピー',
    Grateful: '感謝',
    Cozy: 'まったり',
    Excited: 'ワクワク',
    Tired: 'お疲れ',
    'Missing You': '会いたい',
  },
  pinnedLoveNote: 'ピン留めメモ',
  loveNotePlaceholder: 'パートナーへ短いメモを書こう…',
  pinNote: 'メモを保存',
  notePinned: 'ふたりに共有されました',
  signedBy: '差出人',
  yourRoomCode: 'ルームコード',
  copyCode: 'コピー',
  copied: 'コピー完了',
  nextDate: '次のデート',
  upcomingMilestone: 'カウントダウン',
  memoryWall: '思い出',
  keepsakes: '件',
  openDatePlanner: '予定を開く',
  manageCountdowns: '一覧を見る',
  browseMemories: '壁を開く',
  openPhotobox: 'フォトボックス',
  playGames: 'ゲームで遊ぶ',
  knowMe: 'お気に入りメモ',
  showFavorites: 'お気に入りを表示',
  hideFavorites: '閉じる',
  editFavorites: '編集',
  cancel: 'キャンセル',
  saveFavorites: '保存',
  prefCoffee: 'コーヒー',
  prefMeal: '好きな料理',
  prefScent: '香り・花',
  prefAllergies: 'アレルギー',
  prefSizes: 'サイズ',
  prefWishlist: '欲しいもの',
  emptyNone: '—',
  emptyAddFirstDate: 'デート予定はまだありません',
  emptyAddFirstMemory: '写真はまだありません',
  emptyAddFirstMilestone: '記念日はまだありません',
  notSetYet: '未設定',

  gamesTitle: 'ふたりでゲーム',
  soundOn: '音オン',
  soundOff: '音オフ',
  scoreboard: 'スコア',
  heartsLabel: 'ハート',
  starsLabel: 'スター',
  gameWyr: 'どっち派',
  gameWyrSub: '秘密で選んで一致するかチェック。',
  gameMemory: '神経衰弱',
  gameMemorySub: '6組のペアを揃えよう。',
  gameTtt: '三目並べ',
  gameTttSub: '2人プレイまたはボット対戦。',
  gameQuestions: '質問カード',
  gameQuestionsSub: 'ゆっくり話すための会話カード。',
  gameMonopoly: 'モノポリー',
  gameMonopolySub: '5スポット獲得・破産・16ターン後の総資産で勝敗。',
  gameSnakes: 'ヘビとハシゴ',
  gameSnakesSub: '64マスに先に到達した方が勝ち。',
  gameUno: 'UNO',
  gameUnoSub: '色か数字を合わせて手札を先にゼロにしよう。',
  rollDice: 'サイコロを振る',
  buyProperty: '購入',
  skipBuy: 'パス',
  endTurn: 'ターン終了',
  newGame: '新しいゲーム',
  restart: 'やり直す',
  playAgain: 'もう一度',
  turnLabel: 'ターン',
  winsLabel: '勝',
  twoPlayers: '2人プレイ',
  vsBot: 'vs ボット',
  botName: 'ボット',
  movesLabel: '手数',
  tieGame: '引き分け！',
  friendlyDraw: '引き分け',

  wyrWhichOne: 'ふたりならどっちを選ぶ？',
  wyrOption: '選択肢',
  wyrSecretTurn: 'のターン（秘密）',
  wyrPassTurn: 'のターン（交代）',
  wyrExactMatch: '完全一致！',
  wyrDifferent: '別の選択',
  wyrBoth: 'ふたりとも',
  wyrPickedBy: '選択:',
  wyrTapLock: 'タップして決定',
  wyrHiddenHint: 'ふたりが選ぶまで結果は秘密です。',
  wyrMatchMsg: '息ぴったり！',
  wyrDebateMsg: '今夜のいい話題になりそう。',
  wyrNextPrompt: '次の問題',
  wyrPromptOf: '問題',
  qAll: 'すべて',
  qRomantic: 'ロマンチック',
  qFun: '楽しい',
  qDeep: '深い話',
  qFuture: '未来',
  qCardOf: 'カード',
  qFollowUp: '追加質問',
  qTapFollowUp: 'タップして追加質問',
  qFollowUpBody: '邪魔せずに60秒ずつ話して、最後に感謝をひとつ伝えよう。',
  qShuffle: 'シャッフル',
  qNextCard: '次のカード',
  memoryLabels: {
    coffee: '朝のコーヒー',
    compass: 'ドライブ',
    camera: 'フィルム',
    music: 'スローダンス',
    moon: '夜さんぽ',
    utensils: 'パスタナイト',
  },

  roundLabel: 'ターン',
  propsLabel: '所有',
  netWorthLabel: '資産',
  monopolyStartMsg: 'サイコロを振ろう。5スポット獲得か16ターン後の最高資産で勝利。',
  monopolySpace: {
    start: 'スタート',
    bakery: 'パン屋',
    loveNote: 'メモ',
    cafe: 'カフェ',
    break: '休憩',
    bookshop: '書店',
    pottery: '陶芸',
    tax: 'お会計',
    movie: '映画',
    market: '夜市',
    jazz: 'ジャズ',
    coffee: '珈琲',
    beach: '海辺',
    kyoto: '京都',
  },
  monopolyCard: {
    jacket: '上着から$100発見！',
    bouquet: 'サプライズ花束 (-$80)',
    trivia: 'クイズ優勝 (+$90)',
    gelato: '夜のジェラート (-$60)',
    cashback: 'デート還元 (+$70)',
  },
  monopolyRolled: 'の出目',
  monopolyBuyOffer: '購入価格:',
  monopolyCantAfford: '残高不足',
  monopolyPaidRent: 'が家賃を支払った:',
  monopolyOwnSpot: '自分のスポット！',
  monopolyPaidTax: 'がお会計支払い',
  monopolyBought: 'が購入:',
  monopolyPassed: 'がパス:',
  monopolyWinBankrupt: '破産 — 勝利:',
  monopolyWinMajority: '5スポット獲得で勝利！',
  monopolyWinNetWorth: '16ターン終了！総資産で勝利:',
  snakesStartMsg: '64マスに先に着いた方が勝利。',
  snakesRolled: 'の出目',
  snakesLadder: 'ハシゴを登った',
  snakesSnake: 'ヘビで下がった',
  snakesWin: '64マス到達で勝利！',
  unoDrawCard: 'カードを引く',
  unoPassTurn: 'パス',
  unoChooseColor: '色を選択',
  unoCardsLeft: '枚',
  unoPassDevice: '端末を渡してください:',
  unoRevealHand: '手札を見る',
  unoShout: 'UNO!',
  unoStartMsg: '色か数字を合わせて出そう。',
  unoPlayed: 'が出した:',
  unoSkipped: 'アクションカード！もう一度！',
  unoDrew2: '+2！相手が2枚引く。',
  unoDrew4: 'ワイルド+4！相手が4枚引く。',
  unoDrew: 'が1枚引いた。',
  unoPassed: 'がパスした。',
  unoWins: '手札ゼロで勝利！',
  unoColorRed: '赤',
  unoColorYellow: '黄',
  unoColorGreen: '緑',
  unoColorBlue: '青',

  plannerTitle: 'デート・目標・習慣',
  plannerSubtitle: '予定、バケットリスト、記念日をまとめて管理。',
  tabDates: 'デート',
  tabGoals: '目標',
  tabActivities: '習慣',
  tabMilestones: '記念日',
  filterAllVibes: 'すべての雰囲気',
  filterAnyBudget: '予算すべて',
  vibeCozy: 'まったり',
  vibeOutdoors: 'アウトドア',
  vibeFoodie: 'グルメ',
  vibeCreative: 'クリエイティブ',
  vibeAdventure: '冒険',
  budgetFree: '無料',
  statusIdea: 'アイデア',
  statusPlanned: '予定済み',
  statusCompleted: '完了',
  pickDateForUs: 'ランダムに決める',
  tonightsPick: '今夜のおすすめ',
  scheduleToday: '今日に予定',
  noDatesYet: '一致するアイデアがありません。',
  addDateHeading: 'デートを追加',
  fieldTitle: 'タイトル',
  dateTitlePh: '例: 屋上ジャズ＆デザート',
  fieldVibe: '雰囲気',
  fieldBudget: '予算',
  fieldLocationOpt: '場所（任意）',
  dateLocPh: 'エリアやお店',
  fieldPlannedDateOpt: '予定日（任意）',
  saveDateBtn: '保存',
  errDateTitle: 'タイトルを入力してください。',
  allFilter: 'すべて',
  catTravel: '旅行',
  catHome: '暮らし',
  catFinance: 'お金',
  catWellness: '健康',
  catFun: '楽しみ',
  overallLabel: '全体',
  noGoalsYet: 'このカテゴリーの目標はまだありません。',
  targetLabel: '目標日',
  addGoalHeading: '目標を追加',
  goalTitlePh: '例: 春の旅行貯金',
  fieldCategory: 'カテゴリー',
  fieldOwner: '担当',
  ownerBoth: 'ふたり',
  fieldTargetDateOpt: '目標日（任意）',
  addGoalBtn: '追加',
  errGoalTitle: '目標を入力してください。',
  noActivitiesYet: '習慣はまだありません。',
  cadenceDaily: '毎日',
  cadenceWeekly: '毎週',
  addRitualHeading: '習慣を追加',
  actNameLabel: '習慣名',
  actNamePh: '例: 朝の10分ストレッチ',
  fieldCadence: '頻度',
  addActBtn: '追加',
  errActTitle: '名前を入力してください。',
  noMilestonesYet: '記念日はまだありません。',
  catAnniversary: '記念日',
  catTrip: '旅行',
  catBirthday: '誕生日',
  catMilestone: '節目',
  repeatsYearly: '毎年',
  addCountdownHeading: '記念日を追加',
  msTitlePh: '例: 夏の海ドライブ',
  fieldDate: '日付',
  repeatYearlyCheck: '毎年繰り返す',
  fieldNoteOpt: 'メモ（任意）',
  msNotePh: '短いメモ',
  saveCountdownBtn: '保存',
  errMsTitle: 'タイトルを入力してください。',
  errMsDate: '正しい日付を選択してください。',

  memoriesTitle: 'フォトメモリー',
  memoriesSubtitle: '写真やフォトボックスの記録。',
  addMemory: '写真を追加',
  filterFavorites: 'お気に入り',
  tagDate: 'デート',
  tagTravel: '旅行',
  tagEveryday: '日常',
  tagPhotobox: 'フォトボックス',
  tagMilestone: '節目',
  noMemoriesYet: '思い出はまだありません',
  noMemoriesSub: 'フィルターを変えるか写真を追加しよう。',
  favorite: 'お気に入り',
  favorited: '登録済み',
  saveAsFavorite: 'お気に入りに追加',
  addMemoryHeading: '写真を追加',
  uploadPhotoLabel: '写真をアップロード（自動圧縮）',
  orPickSample: 'サンプル:',
  memTitlePh: '例: 日曜の書店さんぽ',
  fieldTag: 'タグ',
  fieldLocation: '場所',
  memLocPh: 'どこで撮りましたか？',
  fieldCaption: 'キャプション',
  memCaptionPh: '短いメモを残そう…',
  saveMemoryBtn: '保存',
  errMemTitle: 'タイトルを入力してください。',
  errMemImage: '写真を選ぶかサンプルを選択してください。',
  errMemTooBig: 'もう少し小さい画像を選んでください。',
  errMemInvalid: '画像を読み込めませんでした。',

  photoboxTitle: 'デジタルフォトボックス',
  photoboxReadyMsg: '準備完了。カメラを有効にするかサンプルで撮影できます。',
  photoboxNoCamMsg: 'カメラ未対応 — サンプルモードで利用できます。',
  photoboxCamLiveMsg: 'カメラ接続済み。4枚撮影しよう！',
  photoboxCamSkipMsg: 'カメラ許可がスキップされました — サンプルモードが利用可能です。',
  photoboxCamPausedMsg: 'カメラを一時停止しました。',
  enableWebcam: 'カメラを有効化',
  pauseCamera: 'カメラ停止',
  liveWebcamBadge: 'ライブカメラ',
  studioReelBadge: 'サンプルプレビュー',
  frameLabel: 'コマ',
  shoot4Frames: '4枚連続撮影',
  instantStrip: 'すぐ作成',
  snap1: '1枚撮る',
  clearBtn: 'クリア',
  layoutLabel: 'レイアウト',
  layoutStrip: '4コマ縦',
  layoutGrid: '2×2グリッド',
  stripCaptionLabel: 'タイトル',
  filmFilterLabel: 'フィルター',
  paperFrameLabel: 'フレーム色',
  saveToWall: '思い出に保存',
  downloadJpg: 'JPG保存',
  savedToWallToast: 'フォトボックスを保存しました。',
  filterOriginal: '標準',
  filterWarm: '暖色フィルム',
  filterBw: '白黒',
  filterRose: 'ソフトローズ',
  filterVintage: 'ビンテージ',
  frameWhite: 'ホワイト',
  frameObsidian: 'ブラック',
  frameBlush: 'ブラッシュ',
  frameSage: 'セージ',
  photoboxModeLabel: 'モード',
  modeSolo: 'ソロ',
  modeDuo: 'Duo',
  countdownLabel: 'カウントダウン',
  cancelTimer: '停止',
  duoSubtitle: '専用コードで2台の端末をつないで、並んで同時に撮影できます。',
  duoHostHeading: 'ホストとして始める',
  duoHostDesc: '専用コードを発行して、パートナーの端末と接続します。',
  duoHostBtn: 'コードを作成して開始',
  duoJoinHeading: 'コードで参加する',
  duoJoinDesc: 'パートナーの画面に表示されたコードを入力してください。',
  duoCodePlaceholder: 'DUO-XXXXXX',
  duoJoinBtn: 'Duoに参加',
  duoSessionCode: 'セッションコード',
  duoWaitingPartner: 'パートナーの参加を待っています…',
  duoPartnerConnected: '接続完了',
  duoHostRole: 'ホスト',
  duoGuestRole: 'ゲスト',
  duoLeaveBtn: 'Duoを出る',
  duoEndBtn: 'セッション終了',
  duoStart4Shot: 'Duo 4枚連続撮影',
  duoSnap1Shot: 'Duo 1枚撮影',
  duoErrInvalid: '正しいDuoコード（例: DUO-8K4M2P）を入力してください。',
  duoErrNotFound: 'セッションが見つかりません。コードを確認してください。',
  duoErrFull: 'このセッションはすでに2台接続されています。',
  duoDemoHint: 'ライブデモでは同一ブラウザのタブ同士で同期します。別々のスマホやPCで使うにはGoogleでログインしてください。',
  duoWaitingFrame: '待機中…',
  duoHostControlledNote: 'フィルター・枠・レイアウト・タイマーはホストが設定します。撮影開始はどちらからでも可能です。',
  duoSyncedNotice: 'ライブ同期中 — カウントダウンとシャッターが2台同時に動きます。',
  duoSessionEnded: 'ホストがDuoセッションを終了しました。',
  stripSubtextLabel: '下の行（日付・メモ）',
  stripCaptionPh: '名前や好きなテキスト…',
  stripSubtextPh: '日付・場所・ひとこと…',
  presetDate: '日付',
  presetDayWord: '日目',
  presetHide: '非表示',
  tapToEditText: 'タップして編集',
  doneEditing: '完了',

  navPet: 'ペット',
  onlineMode: 'オンライン (2台)',
  passAndPlayMode: '同じ端末',
  onlineHostTitle: 'マッチを作る',
  onlineHostDesc: '専用コードを作って、遠くのパートナーに送ろう。',
  onlineCreateBtn: 'コードを作成',
  onlineJoinTitle: 'コードで参加',
  onlineJoinDesc: 'パートナーのPLAYコードを入力して合流します。',
  onlineJoinBtn: '参加する',
  onlineCodePlaceholder: 'PLAY-XXXXXX',
  onlineWaitingPartner: 'パートナーの参加を待っています…',
  onlineConnected: 'ライブ接続中',
  onlineYourTurn: 'あなたの番',
  onlineWaitingMove: 'パートナーの操作待ち…',
  onlineOpponentCards: '枚',
  onlineLeaveBtn: '退出する',
  onlineSessionEnded: 'ホストが対戦を終了しました。',
  onlineWrongGame: 'このコードは別のゲームのものです。',
  onlineDemoHint: 'デモでは同じコードで2つのタブがリアルタイム連動します。',
  onlineBothReady: '2人とも接続済み',
  onlineRematch: 'もう一度',

  petTitle: 'ふたりのペット',
  petSubtitle: '毎日いっしょにお世話をして、どっちが優しいか競おう。',
  petAdoptTitle: 'ペットをお迎えしよう',
  petAdoptSubtitle: '遠くにいても一緒にお世話できる相棒を選ぼう。ごはん・遊び・お風呂・おやすみができます。',
  petNameLabel: '名前',
  petNamePlaceholder: '例：もち',
  petSpeciesLabel: '種類を選ぶ',
  petAdoptBtn: '一緒にお迎え',
  petSpeciesCat: 'もちねこ',
  petSpeciesBunny: 'わたうさぎ',
  petSpeciesShiba: 'ひなた柴',
  petSpeciesFrog: 'みどりカエル',
  petMoodLabel: '気分',
  petMoodEcstatic: 'ごきげん',
  petMoodHappy: 'ハッピー',
  petMoodOkay: 'ふつう',
  petMoodHungry: 'おなかすいた',
  petMoodSleepy: 'ねむい',
  petMoodSad: 'かまってほしい',
  petStageBaby: 'あかちゃん',
  petStageYoung: 'こども',
  petStageAdult: 'おとな',
  petStageThriving: 'おうさま',
  petLevelLabel: 'レベル',
  petStatHunger: 'まんぷく',
  petStatHappiness: 'なかよし',
  petStatClean: 'せいけつ',
  petStatEnergy: 'げんき',
  petActionFeed: 'ごはん',
  petActionPlay: 'あそぶ',
  petActionClean: 'おふろ',
  petActionSleep: 'おやすみ',
  petActionTreat: 'おやつ',
  petCareBoardTitle: 'お世話ランキング',
  petCareBoardSub: 'お世話するとポイントが増え、どちらが大切にしているか分かります。',
  petLeaderNone: 'まだお世話がありません',
  petLeaderTie: '引き分け',
  petLeadsSuffix: 'がリード中',
  petTotalPts: 'pt',
  petActionsCount: '回',
  petTodayCount: '今日',
  petBothCaredToday: '今日は2人ともお世話しました！',
  petRecentLog: '最近のお世話',
  petLogEmpty: 'ごはんや遊びでお世話記録を始めましょう。',
  petOpenBtn: 'ペットを見る',
  petDashTitle: 'ふたりのペット',
  petRenameBtn: '名前変更',
  petSaveNameBtn: '保存',
  petSwitchDemoActor: '操作する人 (デモ)',
  petActedSuffix: {
    feed: 'がごはんをあげました：',
    play: 'が遊びました：',
    clean: 'がお風呂に入れました：',
    sleep: 'が寝かしつけました：',
    treat: 'がおやつをあげました：',
  },
  petJustNow: 'たった今',
  petMinutesAgo: '分前',
  petHoursAgo: '時間前',
  petDaysAgo: '日前',

  roomSettingsTitle: 'ルーム設定',
  roomModalSubLocal: 'ライブデモモードです。同期するにはログインしてください。',
  roomModalSubCloud: '同期中:',
  joinDifferentRoom: '別のルームコードで参加',
  partnerAName: 'パートナーAの名前',
  partnerBName: 'パートナーBの名前',
  partnerOnlySelfHint: '自分の名前のみ編集できます。',
  partnerLocksTheirName: 'パートナー自身の名前は本人が設定します。',
  anniversaryDate: 'ふたりの記念日',
  saveRoomDetails: '保存',
  signOut: 'ログアウト',
  saved: '保存済み',
  errEnterYourName: '名前を入力してください。',
  errPickValidDate: '正しい日付を選択してください。',
  setupStepBasics: '基本情報',
  setupStepFavorites: 'お気に入り',
  setupFavTitle: '自分の好きなこと',
  setupFavSubtitle: '任意 — パートナーが覚えておけるよう、好みを少しだけ共有できます。',
  setupNextBtn: '次へ：お気に入り',
  setupBackBtn: '戻る',
  setupSkipFavBtn: 'スキップして完了',
  prefOnlySelfHint: 'パートナーのお気に入りは本人が入力します。',
  resetRoomTitle: 'ルームを初期化',
  resetRoomHint: 'デート・目標・習慣・カウントダウン・思い出・メモ・スコアをすべて削除して真っ白に戻します。',
  resetRoomBtn: 'データをすべて消去',
  resetRoomConfirm: '消去を確定する',
  resetRoomDone: 'ルームを初期化しました。',
  birthdaysTitle: '誕生日',
  editDates: '日付を変更',
  birthdayMissingHint: 'ルーム設定で入力',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = { en, id, es, ja };

export const LOCALIZED_WYR_PROMPTS: Record<LanguageCode, ReadonlyArray<{ id: string; category: string; optionA: string; optionB: string }>> = {
  en: [
    { id: 'w1', category: 'Travel', optionA: 'Cabin in the snowy mountains', optionB: 'Cliffside villa by the sea' },
    { id: 'w2', category: 'Date Night', optionA: 'Cook a three-course meal at home', optionB: 'Find a hidden late-night diner' },
    { id: 'w3', category: 'Weekend', optionA: 'No plans, slow coffee & books', optionB: 'Spontaneous road trip with no map' },
    { id: 'w4', category: 'Silly', optionA: 'Swap wardrobes for a full day', optionB: 'Let the other order every meal for a week' },
    { id: 'w5', category: 'Future', optionA: 'Live in Kyoto for one year', optionB: 'Live on the coast of Lisbon for one year' },
    { id: 'w6', category: 'Comfort', optionA: 'Rainy afternoon movie marathon', optionB: 'Golden hour picnic with music' },
  ],
  id: [
    { id: 'w1', category: 'Liburan', optionA: 'Kabin di pegunungan salju', optionB: 'Vila tebing di tepi laut' },
    { id: 'w2', category: 'Kencan', optionA: 'Masak 3 menu di rumah bersama', optionB: 'Cari tempat makan malam tersembunyi' },
    { id: 'w3', category: 'Akhir pekan', optionA: 'Santai tanpa jadwal, kopi & buku', optionB: 'Road trip spontan tanpa rencana' },
    { id: 'w4', category: 'Lucu', optionA: 'Tukar gaya baju seharian', optionB: 'Pasangan yang pilihkan semua menu seminggu' },
    { id: 'w5', category: 'Masa depan', optionA: 'Tinggal setahun di Kyoto', optionB: 'Tinggal setahun di pesisir Lisbon' },
    { id: 'w6', category: 'Nyaman', optionA: 'Maraton film saat hujan', optionB: 'Piknik sore dengan musik akustik' },
  ],
  es: [
    { id: 'w1', category: 'Viajes', optionA: 'Cabaña en la montaña nevada', optionB: 'Villa frente al mar' },
    { id: 'w2', category: 'Cita', optionA: 'Cocinar tres platos en casa', optionB: 'Descubrir un sitio nocturno secreto' },
    { id: 'w3', category: 'Fin de semana', optionA: 'Café tranquilo y libros sin planes', optionB: 'Escapada espontánea sin mapa' },
    { id: 'w4', category: 'Divertido', optionA: 'Intercambiar ropa todo el día', optionB: 'Que el otro elija cada comida una semana' },
    { id: 'w5', category: 'Futuro', optionA: 'Vivir un año en Kioto', optionB: 'Vivir un año en la costa de Lisboa' },
    { id: 'w6', category: 'Confort', optionA: 'Maratón de pelis en día de lluvia', optionB: 'Pícnic al atardecer con música' },
  ],
  ja: [
    { id: 'w1', category: '旅行', optionA: '雪山のキャビンに泊まる', optionB: '海辺の崖の上のヴィラ' },
    { id: 'w2', category: 'デート', optionA: 'おうちで3品コースを手作り', optionB: '隠れ家の深夜食堂を探す' },
    { id: 'w3', category: '週末', optionA: '予定なしでコーヒーと読書', optionB: '地図なしの思いつきドライブ' },
    { id: 'w4', category: 'ユニーク', optionA: '1日だけ服を交換する', optionB: '1週間ごはんを相手に選んでもらう' },
    { id: 'w5', category: '未来', optionA: '京都に1年住む', optionB: 'リスボンの海辺に1年住む' },
    { id: 'w6', category: 'まったり', optionA: '雨の日に映画マラソン', optionB: '夕暮れのピクニックと音楽' },
  ],
};

export const LOCALIZED_QUESTIONS: Record<LanguageCode, ReadonlyArray<{ id: string; category: 'Romantic' | 'Fun' | 'Deep' | 'Future'; prompt: string }>> = {
  en: [
    { id: 'q1', category: 'Romantic', prompt: 'What small habit of mine still makes you smile when you notice it?' },
    { id: 'q2', category: 'Deep', prompt: 'When do you feel most understood and at ease with me?' },
    { id: 'q3', category: 'Fun', prompt: 'If our relationship had a three-song soundtrack, what songs make the cut?' },
    { id: 'q4', category: 'Future', prompt: 'Picture an ordinary Tuesday morning five years from now — what does it look like?' },
    { id: 'q5', category: 'Romantic', prompt: 'Which memory from this past year would you bottle up and replay first?' },
    { id: 'q6', category: 'Fun', prompt: 'What absurd hobby should we try together once just for the story?' },
  ],
  id: [
    { id: 'q1', category: 'Romantic', prompt: 'Kebiasaan kecilku apa yang masih bikin kamu tersenyum tiap melihatnya?' },
    { id: 'q2', category: 'Deep', prompt: 'Kapan kamu merasa paling dimengerti dan nyaman bersamaku?' },
    { id: 'q3', category: 'Fun', prompt: 'Kalau hubungan kita punya 3 lagu tema, lagu apa saja yang masuk?' },
    { id: 'q4', category: 'Future', prompt: 'Bayangkan pagi hari Selasa biasa lima tahun lagi — seperti apa rasanya?' },
    { id: 'q5', category: 'Romantic', prompt: 'Kenangan mana tahun ini yang paling ingin kamu ulang pertama kali?' },
    { id: 'q6', category: 'Fun', prompt: 'Hobi unik apa yang harus kita coba bareng sekali untuk cerita seru?' },
  ],
  es: [
    { id: 'q1', category: 'Romantic', prompt: '¿Qué pequeño hábito mío todavía te saca una sonrisa?' },
    { id: 'q2', category: 'Deep', prompt: '¿Cuándo te sientes más comprendido y tranquilo conmigo?' },
    { id: 'q3', category: 'Fun', prompt: 'Si tuviéramos una banda sonora de tres canciones, ¿cuáles serían?' },
    { id: 'q4', category: 'Future', prompt: 'Imagina un martes normal dentro de cinco años — ¿cómo lo ves?' },
    { id: 'q5', category: 'Romantic', prompt: '¿Qué recuerdo de este año volverías a vivir primero?' },
    { id: 'q6', category: 'Fun', prompt: '¿Qué pasatiempo curioso deberíamos probar juntos solo por la anécdota?' },
  ],
  ja: [
    { id: 'q1', category: 'Romantic', prompt: '見かけるたびに思わず笑顔になる私の小さなクセは？' },
    { id: 'q2', category: 'Deep', prompt: '私といて一番安心したり理解されていると感じるのはどんな時？' },
    { id: 'q3', category: 'Fun', prompt: 'ふたりの関係を3曲のプレイリストにするなら何を選ぶ？' },
    { id: 'q4', category: 'Future', prompt: '5年後の普通の火曜日の朝、どんなふうに過ごしている？' },
    { id: 'q5', category: 'Romantic', prompt: 'この1年で一番もう一度味わいたい思い出はどれ？' },
    { id: 'q6', category: 'Fun', prompt: 'ネタ作りにふたりで一度挑戦してみたいユニークな趣味は？' },
  ],
};
